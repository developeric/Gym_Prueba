import writeXlsxFile from 'write-excel-file/browser'
import { hoy } from '../../lib/fechas'
import { dias } from '../../lib/semana'
import type { Ingreso } from '../asistencia/almacen'
import type { Linea } from '../caja/almacen'
import type { Cierre } from '../caja/datos'
import type { Clase, Inscripcion } from '../clases/datos'
import { historial, planesAnteriores } from '../reportes/datos'
import type { Rutinas } from '../rutinas/datos'
import { estadoDe, precios } from '../socios/cuotas'
import { planes, type Socio } from '../socios/tipos'

export interface Todo {
  socios: Socio[]
  /** Cobros y movimientos, sin el historial de ejemplo. */
  lineas: Linea[]
  cierres: Cierre[]
  clases: Clase[]
  inscripciones: Inscripcion[]
  presentes: Inscripcion[]
  rutinas: Rutinas
  ingresos: Ingreso[]
}

type Celda = string | number | { value: Date; type: DateConstructor; format: string } | null

const fecha = (texto: string): Celda => (texto ? { value: new Date(`${texto}T00:00:00Z`), type: Date, format: 'dd/mm/yyyy' } : null)
const horaDe = (momento: number) => new Date(momento).toTimeString().slice(0, 5)
const diaDe = (momento: number) => {
  const d = new Date(momento)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

function hoja(nombre: string, columnas: [titulo: string, ancho: number][], filas: Celda[][]) {
  return {
    sheet: nombre,
    columns: columnas.map(([, width]) => ({ width })),
    data: [columnas.map(([value]) => ({ value, fontWeight: 'bold' as const })), ...filas],
  }
}

export function armarHojas(t: Todo) {
  const nombre = (numero: number) => t.socios.find((s) => s.numero === numero)?.nombre ?? `Cliente N.º ${numero}`
  const lineas = [
    ...t.lineas.map((l) => ({ ...l, origen: 'Registrado' })),
    ...historial.lineas.map((l) => ({ ...l, origen: 'Ejemplo' })),
  ].sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`))
  const movimientos = (titulo: string, tipo: Linea['tipo']) =>
    hoja(
      titulo,
      [['Fecha', 12], ['Hora', 8], ['Concepto', 36], ['Categoría', 18], ['Medio de pago', 16], ['Monto', 12], ['Origen', 12]],
      lineas.filter((l) => l.tipo === tipo).map((l) => [fecha(l.fecha), l.hora, l.concepto, l.categoria, l.medio, l.monto, l.origen]),
    )
  const deClase = (titulo: string, lista: Inscripcion[]) =>
    hoja(
      titulo,
      [['Fecha', 12], ['Clase', 18], ['Hora', 8], ['Número', 8], ['Cliente', 28]],
      lista.map((i) => {
        const c = t.clases.find((x) => x.id === i.claseId)
        return [fecha(i.fecha), c?.nombre ?? '', c?.hora ?? '', i.numero, nombre(i.numero)]
      }),
    )
  const meses = planesAnteriores.length

  return [
    hoja(
      'Clientes',
      [['Número', 8], ['DNI', 12], ['Nombre', 28], ['Teléfono', 18], ['Plan', 10], ['Cuota', 10], ['Estado', 12], ['Vencimiento', 14], ['Último pago', 14], ['Alta', 12], ['Baja', 12]],
      t.socios.map((s) => [s.numero, s.dni, s.nombre, s.telefono, s.plan, precios[s.plan], s.baja ? 'Inactivo' : estadoDe(s), fecha(s.vencimiento), fecha(s.ultimoPago), fecha(s.alta ?? ''), fecha(s.baja ?? '')]),
    ),
    movimientos('Ingresos', 'ingreso'),
    movimientos('Egresos', 'egreso'),
    hoja(
      'Cierres de caja',
      [['Fecha', 12], ['Cambio inicial', 16], ['Esperado', 12], ['Contado', 12], ['Diferencia', 12]],
      t.cierres.map((c) => [fecha(c.fecha), c.cambioInicial, c.esperado, c.contado, c.contado - c.esperado]),
    ),
    hoja(
      'Clases',
      [['Día', 12], ['Hora', 8], ['Clase', 18], ['Profesor', 20]],
      [...t.clases].sort((a, b) => a.dia - b.dia || a.hora.localeCompare(b.hora)).map((c) => [dias[c.dia], c.hora, c.nombre, c.profesor]),
    ),
    deClase('Anotados', t.inscripciones),
    deClase('Asistencia a clases', t.presentes),
    hoja(
      'Rutinas',
      [['Número', 8], ['Cliente', 28], ['Día', 12], ['Ejercicio', 28], ['Músculos', 12], ['Series', 8], ['Repeticiones', 14], ['Peso (kg)', 10]],
      Object.entries(t.rutinas).flatMap(([numero, porDia]) =>
        Object.entries(porDia).flatMap(([dia, ejercicios]) =>
          ejercicios.map((e) => [Number(numero), nombre(Number(numero)), dias[Number(dia)], e.nombre, e.grupo, e.series, e.repeticiones, e.peso]),
        ),
      ),
    ),
    hoja(
      'Ingresos al gimnasio',
      [['Fecha', 12], ['Hora', 8], ['Número', 8], ['Cliente', 28], ['Origen', 12]],
      [
        ...t.ingresos.map((i) => [fecha(diaDe(i.momento)), horaDe(i.momento), i.numero, nombre(i.numero), 'Registrado']),
        // El historial de ejemplo no dice quién ingresó.
        ...historial.visitas.map((v) => [fecha(v.fecha), `${String(v.hora).padStart(2, '0')}:00`, null, '', 'Ejemplo']),
      ],
    ),
    hoja(
      'Planes meses anteriores',
      [['Meses atrás', 12], ...planes.map((p): [string, number] => [p, 10]), ['Origen', 12]],
      planesAnteriores.map((cantidades, i) => [meses - i, ...cantidades, 'Ejemplo']),
    ),
  ]
}

export async function descargarExcel(todo: Todo): Promise<void> {
  await writeXlsxFile(armarHojas(todo)).toFile(`gimnasio-todo-${hoy()}.xlsx`)
}
