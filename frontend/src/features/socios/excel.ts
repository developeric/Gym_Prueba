import { readSheet } from 'read-excel-file/browser'
import writeXlsxFile from 'write-excel-file/browser'
import { aTexto, hoy } from '../../lib/fechas'
import { estadoDe } from './cuotas'
import { siguienteNumero } from './almacen'
import { esDni, limpiarDni } from './dni'
import { planes, type Socio } from './tipos'

const columnas = ['Número', 'DNI', 'Nombre', 'Teléfono', 'Plan', 'Vencimiento', 'Último pago', 'Estado']

export interface Importacion {
  socios: Socio[]
  nuevos: number
  actualizados: number
  errores: string[]
}

const sinTildes = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Las celdas de fecha llegan en UTC; también se acepta texto DD/MM/AAAA. */
function leerFecha(celda: unknown): string | null {
  if (celda instanceof Date) return celda.toISOString().slice(0, 10)
  const partes = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(celda ?? '').trim())
  if (!partes) return null
  const [, dia, mes, anio] = partes.map(Number)
  const fecha = new Date(anio, mes - 1, dia)
  return fecha.getDate() === dia && fecha.getMonth() === mes - 1 ? aTexto(fecha) : null
}

function celdaFecha(texto: string) {
  return texto ? { value: new Date(`${texto}T00:00:00Z`), type: Date, format: 'dd/mm/yyyy' } : null
}

export async function exportar(socios: Socio[]): Promise<void> {
  const encabezado = columnas.map((c) => ({ value: c, fontWeight: 'bold' as const }))
  const filas = socios.map((s) => [
    s.numero,
    s.dni,
    s.nombre,
    s.telefono,
    s.plan,
    celdaFecha(s.vencimiento),
    celdaFecha(s.ultimoPago),
    s.baja ? 'Baja' : estadoDe(s),
  ])
  await writeXlsxFile([encabezado, ...filas], {
    sheet: 'Socios',
    columns: [8, 12, 28, 18, 12, 14, 14, 12].map((width) => ({ width })),
  }).toFile(`socios-${hoy()}.xlsx`)
}

/** Lee el archivo y arma el resumen; no guarda nada. */
export async function leerExcel(archivo: File, actuales: Socio[]): Promise<Importacion> {
  const [encabezado = [], ...filas] = await readSheet(archivo)
  const titulos = encabezado.map((c) => String(c ?? '').trim().toLowerCase())
  const faltan = ['Nombre', 'Plan', 'Vencimiento'].filter((c) => !titulos.includes(c.toLowerCase()))
  if (faltan.length > 0) throw new Error(`Faltan las columnas: ${faltan.join(', ')}.`)

  const existentes = new Map(actuales.map((s) => [s.numero, s]))
  const leidos = new Map<number, Socio>()
  const errores: string[] = []
  let libre = siguienteNumero(actuales)
  /** DNI → número de socio, para no repetirlo. */
  const dnis = new Map(actuales.filter((s) => s.dni).map((s) => [s.dni, s.numero]))

  filas.forEach((fila, i) => {
    const celda = (columna: string): unknown => fila[titulos.indexOf(columna.toLowerCase())]
    const texto = (columna: string) => String(celda(columna) ?? '').trim()
    if (fila.every((c) => c === null || c === '')) return

    const escrito = texto('Número')
    const numero = escrito ? Number(escrito) : libre
    const nombre = texto('Nombre')
    const plan = planes.find((p) => sinTildes(p) === sinTildes(texto('Plan')))
    const vencimiento = leerFecha(celda('Vencimiento'))
    const rechazar = (motivo: string) => errores.push(`Fila ${i + 2}: ${motivo}.`)

    if (!Number.isInteger(numero) || numero < 1) return rechazar('el número no es válido')
    if (leidos.has(numero)) return rechazar(`el número ${numero} está repetido`)
    if (!nombre) return rechazar('falta el nombre')
    if (!plan) return rechazar(`el plan debe ser ${planes.join(', ')}`)
    if (!vencimiento) return rechazar('el vencimiento debe ser una fecha DD/MM/AAAA')

    const anterior = existentes.get(numero)
    const dni = limpiarDni(texto('DNI')) || (anterior?.dni ?? '')
    if (!anterior && !dni) return rechazar('falta el DNI')
    if (dni && !esDni(dni)) return rechazar('el DNI debe tener entre 6 y 9 números')
    if (dni && (dnis.get(dni) ?? numero) !== numero) return rechazar(`el DNI ${dni} es de otro cliente`)
    if (dni) dnis.set(dni, numero)

    leidos.set(numero, {
      numero,
      dni,
      nombre,
      plan,
      alta: anterior ? anterior.alta : hoy(),
      baja: anterior?.baja ?? (texto('Estado') === 'Baja' ? hoy() : undefined),
      vencimiento,
      telefono: titulos.includes('teléfono') ? texto('Teléfono') : (anterior?.telefono ?? ''),
      ultimoPago: leerFecha(celda('Último pago')) ?? anterior?.ultimoPago ?? '',
    })
    libre = Math.max(libre, numero + 1)
  })

  const socios = [...leidos.values()]
  const actualizados = socios.filter((s) => existentes.has(s.numero)).length
  return { socios, actualizados, nuevos: socios.length - actualizados, errores }
}
