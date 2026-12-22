export const planes = ['Mensual', 'Trimestral', 'Anual'] as const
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
}
