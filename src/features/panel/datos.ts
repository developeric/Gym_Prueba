import type { Fila } from '../../components/Lista'
import { estadoDe, textoVencimiento } from '../socios/cuotas'
import type { Socio } from '../socios/tipos'

// Datos de ejemplo: se reemplazan por Supabase.
export const metaDelMes = 2_400_000

export function filasDeVencimientos(socios: Socio[]): Fila[] {
  return socios.map((s) => ({
    id: String(s.numero),
    principal: s.nombre,
    detalle: textoVencimiento(s),
    alerta: estadoDe(s) === 'Vencida',
  }))
}
