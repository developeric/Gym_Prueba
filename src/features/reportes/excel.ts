import writeXlsxFile from 'write-excel-file/browser'
import { hoy } from '../../lib/fechas'
import type { Linea } from '../caja/almacen'

interface Fila {
  etiqueta: string
  valor: number
}

const titulos = (...nombres: string[]) => nombres.map((value) => ({ value, fontWeight: 'bold' as const }))
const anchos = (...valores: number[]) => valores.map((width) => ({ width }))

export interface Reporte {
  lineas: Linea[]
  meses: { mes: string; ingresos: number; egresos: number }[]
  /** Mes o semana a la que corresponden los planes y la asistencia. */
  tramo: string
  planes: Fila[]
  porDia: Fila[]
  porHora: Fila[]
}

export async function exportarReporte({ lineas, meses, tramo, planes, porDia, porHora }: Reporte): Promise<void> {
  const tabla = (nombre: string, columna: string, cantidad: string, periodo: string, filas: Fila[]) => ({
    sheet: nombre,
    columns: anchos(14, 12, 28),
    data: [titulos(columna, cantidad, 'Período'), ...filas.map((f) => [f.etiqueta, f.valor, periodo])],
  })

  await writeXlsxFile([
    {
      sheet: 'Movimientos',
      columns: anchos(12, 8, 10, 36, 18, 14, 12, 20),
      data: [
        titulos('Fecha', 'Hora', 'Tipo', 'Concepto', 'Categoría', 'Medio de pago', 'Monto', 'Origen'),
        ...lineas.map((l) => [
          { value: new Date(`${l.fecha}T00:00:00Z`), type: Date, format: 'dd/mm/yyyy' },
          l.hora,
          l.tipo === 'ingreso' ? 'Ingreso' : 'Egreso',
          l.concepto,
          l.categoria,
          l.medio,
          l.tipo === 'ingreso' ? l.monto : -l.monto,
          l.id.startsWith('h-') ? 'Historial de ejemplo' : 'Caja',
        ]),
      ],
    },
    {
      sheet: 'Por mes',
      columns: anchos(14, 14, 14, 14),
      data: [titulos('Mes', 'Ingresos', 'Egresos', 'Ganancia'), ...meses.map((m) => [m.mes, m.ingresos, m.egresos, m.ingresos - m.egresos])],
    },
    tabla('Planes', 'Plan', 'Clientes', tramo.split(' · ')[0], planes),
    tabla('Asistencia por día', 'Día', 'Ingresos', tramo, porDia),
    tabla('Asistencia por hora', 'Hora', 'Ingresos', tramo, porHora),
  ]).toFile(`reporte-${hoy()}.xlsx`)
}
