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
  /** Quién lo anuló y cuándo; un anulado no suma. */
  anulado?: { nombre: string; momento: number }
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
