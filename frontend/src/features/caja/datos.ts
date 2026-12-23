import { diasDesdeHoy, hoy } from '../../lib/fechas'

export const medios = ['Efectivo', 'Transferencia', 'Tarjeta'] as const
export type Medio = (typeof medios)[number]

export type Tipo = 'ingreso' | 'egreso'

export interface Movimiento {
  id: string
  tipo: Tipo
  concepto: string
  categoria: string
  monto: number
  medio: Medio
  /** AAAA-MM-DD */
  fecha: string
  /** HH:MM */
  hora: string
}

export interface Cierre {
  fecha: string
  cambioInicial: number
  contado: number
  esperado: number
}

export const categorias: Record<Tipo, string[]> = {
  ingreso: ['Bebidas', 'Suplementos', 'Productos', 'Otros'],
  egreso: ['Alquiler', 'Sueldos', 'Servicios', 'Limpieza', 'Mantenimiento', 'Compras', 'Otros'],
}

// Movimientos de ejemplo. Los gastos fijos van el día 1 del mes.
export function movimientosDeEjemplo(): Movimiento[] {
  const primero = `${diasDesdeHoy(0).slice(0, 7)}-01`
  return [
    { id: 'm1', tipo: 'ingreso', concepto: 'Venta de bebidas', categoria: 'Bebidas', monto: 4_500, medio: 'Efectivo', fecha: hoy(), hora: '09:15' },
    { id: 'm2', tipo: 'egreso', concepto: 'Artículos de limpieza', categoria: 'Limpieza', monto: 18_000, medio: 'Efectivo', fecha: hoy(), hora: '08:40' },
    { id: 'm3', tipo: 'egreso', concepto: 'Alquiler del local', categoria: 'Alquiler', monto: 310_000, medio: 'Transferencia', fecha: primero, hora: '10:00' },
    { id: 'm4', tipo: 'egreso', concepto: 'Sueldos', categoria: 'Sueldos', monto: 450_000, medio: 'Transferencia', fecha: primero, hora: '10:05' },
  ]
}
