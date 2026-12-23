export const planes = ['Diario', '3 días', '6 días'] as const
export type Plan = (typeof planes)[number]

export interface Socio {
  numero: number
  /** Solo números; vacío si no se cargó. */
  dni: string
  nombre: string
  telefono: string
  plan: Plan
  /** AAAA-MM-DD */
  vencimiento: string
  /** Momento en que termina el pase Diario (23:59 del día siguiente al pago). */
  paseHasta?: string
  /** AAAA-MM-DD; vacío si no hay pagos registrados. */
  ultimoPago: string
  /** AAAA-MM-DD; sin dato en los anteriores. */
  alta?: string
  /** AAAA-MM-DD en que se dio de baja; sin dato si está activo. */
  baja?: string
}
