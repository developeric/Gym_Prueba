import { estadoDe } from '../socios/cuotas'
import type { Socio } from '../socios/tipos'
import { diasPreviosDeLaSemana } from './almacen'

/** Por qué hay que avisar al ingresar; null si está todo en orden. No bloquea el ingreso. */
export type Aviso = 'vencida' | 'sin-pase' | 'sin-dias' | null

export function avisoDe(socio: Socio): Aviso {
  const estado = estadoDe(socio)
  if (estado === 'Vencida') return 'vencida'
  if (estado === 'Sin pase') return 'sin-pase'
  return socio.plan === '3 días' && diasPreviosDeLaSemana(socio.numero) >= 3 ? 'sin-dias' : null
}
