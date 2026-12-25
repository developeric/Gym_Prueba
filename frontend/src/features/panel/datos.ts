import type { Fila } from '../../components/Lista'
import { estadoDe, textoVencimiento } from '../socios/cuotas'
import type { Socio } from '../socios/tipos'

export function filasDeVencimientos(socios: Socio[]): Fila[] {
  return socios.map((s) => ({
    id: String(s.numero),
    principal: s.nombre,
    detalle: textoVencimiento(s),
    alerta: estadoDe(s) === 'Vencida',
  }))
}
