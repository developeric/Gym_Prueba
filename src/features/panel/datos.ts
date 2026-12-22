import type { Fila } from '../../components/Lista'
import { estadoDe, textoVencimiento } from '../socios/cuotas'
import type { Socio } from '../socios/tipos'

// Datos de ejemplo: se reemplazan por Supabase.
export const metaDelMes = 2_400_000

export const clasesDeHoy: Fila[] = [
  { id: 'funcional', principal: '15:00 Funcional · Ana Ruiz', detalle: '14 de 16' },
  { id: 'spinning', principal: '18:00 Spinning · Nico Paz', detalle: 'Completo', alerta: true },
  { id: 'cross', principal: '20:00 Cross · Vera Luna', detalle: '9 de 15' },
]

export function filasDeVencimientos(socios: Socio[]): Fila[] {
  return socios.map((s) => ({
    id: String(s.numero),
    principal: s.nombre,
    detalle: textoVencimiento(s),
    alerta: estadoDe(s) === 'Vencida',
  }))
}
