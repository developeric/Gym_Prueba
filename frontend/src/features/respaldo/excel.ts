import writeXlsxFile from 'write-excel-file/browser'
import { hoy } from '../../lib/fechas'
import { dias } from '../../lib/semana'
import type { Ingreso } from '../asistencia/almacen'
import type { Linea } from '../caja/almacen'
import type { Cierre } from '../caja/datos'
import type { Clase, Inscripcion } from '../clases/datos'
import type { Rutinas } from '../rutinas/datos'
import { estadoDe, precios } from '../socios/cuotas'
import type { Socio } from '../socios/tipos'

export interface Todo {
  socios: Socio[]
  /** Cobros y movimientos, anulados incluidos. */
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

function hoja(nombre: string, columnas: [titulo: string, ancho: number][], filas: Celda[][]) {
  return {
    sheet: nombre,
    columns: columnas.map(([, width]) => ({ width })),
    data: [columnas.map(([value]) => ({ value, fontWeight: 'bold' as const })), ...filas],
  }
}

export function armarHojas(t: Todo) {
  const nombre = (numero: number) => t.socios.find((s) => s.numero === numero)?.nombre ?? `Cliente N.º ${numero}`
  const movimientos = (titulo: string, lineas: Linea[]) =>
    hoja(
      titulo,
      [['Fecha', 12], ['Hora', 8], ['Tipo', 10], ['Concepto', 36], ['Categoría', 18], ['Medio de pago', 16], ['Monto', 12], ['Anulado por', 20]],
      lineas.map((l) => [fecha(l.fecha), l.hora, l.tipo, l.concepto, l.categoria, l.medio, l.monto, l.anulado?.nombre ?? '']),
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
  return [
    hoja(
      'Clientes',
      [['Número', 8], ['DNI', 12], ['Nombre', 28], ['Teléfono', 18], ['Plan', 10], ['Cuota', 10], ['Estado', 12], ['Vencimiento', 14], ['Último pago', 14], ['Alta', 12], ['Baja', 12]],
      t.socios.map((s) => [s.numero, s.dni, s.nombre, s.telefono, s.plan, precios[s.plan], s.baja ? 'Inactivo' : estadoDe(s), fecha(s.vencimiento), fecha(s.ultimoPago), fecha(s.alta ?? ''), fecha(s.baja ?? '')]),
    ),
    movimientos('Ingresos', t.lineas.filter((l) => l.tipo === 'ingreso' && !l.anulado)),
    movimientos('Egresos', t.lineas.filter((l) => l.tipo === 'egreso' && !l.anulado)),
    movimientos('Anulados', t.lineas.filter((l) => l.anulado)),
    hoja(
      'Cierres de caja',
      [['Fecha', 12], ['Cambio inicial', 16], ['Esperado', 12], ['Contado', 12], ['Diferencia', 12]],
      t.cierres.map((c) => [fecha(c.fecha), c.cambioInicial, c.esperado, c.contado, c.contado - c.esperado]),
    ),
    hoja(
      'Clases',
      [['Día', 12], ['Hora', 8], ['Clase', 18], ['Profesor', 20], ['Baja', 12]],
      [...t.clases].sort((a, b) => a.dia - b.dia || a.hora.localeCompare(b.hora)).map((c) => [dias[c.dia], c.hora, c.nombre, c.profesor, c.baja ? fecha(c.baja) : null]),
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
      [['Fecha', 12], ['Hora', 8], ['Número', 8], ['Cliente', 28]],
      t.ingresos.map((i) => [fecha(i.fecha), horaDe(i.momento), i.numero, nombre(i.numero)]),
    ),
  ]
}

export async function descargarExcel(todo: Todo): Promise<void> {
  await writeXlsxFile(armarHojas(todo)).toFile(`gimnasio-todo-${hoy()}.xlsx`)
}
