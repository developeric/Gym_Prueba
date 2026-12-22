export const planes = ['Diario', '3 días', '6 días'] as const
export type Plan = (typeof planes)[number]

export interface Socio {
  numero: number
  nombre: string
  telefono: string
  plan: Plan
  /** AAAA-MM-DD */
  vencimiento: string
  /** AAAA-MM-DD; vacío si no hay pagos registrados. */
  ultimoPago: string
  /** AAAA-MM-DD; sin dato en los anteriores. */
  alta?: string
}
