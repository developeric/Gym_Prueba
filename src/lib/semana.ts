import { aTexto } from './fechas'

export const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'] as const

/** Posición de hoy en `dias`; el domingo se muestra el lunes siguiente. */
export function diaDeHoy(): number {
  const dia = new Date().getDay()
  return dia === 0 ? 0 : dia - 1
}

/** Fechas de lunes a sábado de la semana en curso (la próxima si es domingo). */
export function fechasDeLaSemana(): string[] {
  const hoy = new Date()
  const desdeLunes = hoy.getDay() === 0 ? -1 : hoy.getDay() - 1
  return dias.map((_, i) => aTexto(new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - desdeLunes + i)))
}

export function esDomingo(): boolean {
  return new Date().getDay() === 0
}
