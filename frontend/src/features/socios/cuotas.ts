import { aTexto, diasHasta, fechaCorta, hoy, sumarDias } from '../../lib/fechas'
import type { Pago } from './pagos'
import type { Plan, Socio } from './tipos'

// Diario por día; 3 y 6 días, por mes.
export const precios: Record<Plan, number> = { Diario: 10_000, '3 días': 30_000, '6 días': 50_000 }

export type Estado = 'Vencida' | 'Por vencer' | 'Al día' | 'Sin pase'

/** Hasta las 23:59 del día siguiente al pago; sin ese dato, el pase vale hasta la fecha de vencimiento. */
const paseVigente = (socio: Socio) => (socio.paseHasta ? Date.parse(socio.paseHasta) > Date.now() : diasHasta(socio.vencimiento) >= 0)

function textoPase(socio: Socio): string {
  if (!paseVigente(socio)) return 'Sin pase vigente'
  if (!socio.paseHasta) return 'Pase de hoy pagado'
  const fin = new Date(socio.paseHasta)
  return `Pase hasta ${aTexto(fin) === hoy() ? 'hoy' : 'mañana'} a las ${fin.toTimeString().slice(0, 5)}`
}

/** El plan Diario es un pase hasta el día siguiente; los otros son cuotas mensuales. */
export function estadoDe(socio: Socio): Estado {
  const dias = diasHasta(socio.vencimiento)
  if (socio.plan === 'Diario') return paseVigente(socio) ? 'Al día' : 'Sin pase'
  if (dias < 0) return 'Vencida'
  return dias <= 7 ? 'Por vencer' : 'Al día'
}

/** Se cobra a quien está vencido o vence en 7 días o menos. Con un pase vigente se puede pasar a un plan mensual. */
export function puedeCobrar(socio: Socio, plan: Plan = socio.plan): boolean {
  if (socio.plan === 'Diario') return plan !== 'Diario' || !paseVigente(socio)
  return diasHasta(socio.vencimiento) <= 7
}

export function motivoSinCobro(socio: Socio): string {
  if (socio.plan === 'Diario') return 'Ya tiene un pase vigente: se puede cobrar otro cuando termine, o pasarlo a un plan mensual.'
  return `Está al día hasta el ${fechaCorta(socio.vencimiento)}. Se puede cobrar desde el ${fechaCorta(sumarDias(socio.vencimiento, -7))}.`
}

export function textoVencimiento(socio: Socio): string {
  const dias = diasHasta(socio.vencimiento)
  if (socio.plan === 'Diario') return textoPase(socio)
  // Alta sin cobro (falló o se anuló): queda con la fecha del día anterior. Los importados usan su fecha.
  if (!socio.ultimoPago && socio.alta && socio.vencimiento === sumarDias(socio.alta, -1)) return 'Todavía no pagó'
  if (dias < -1) return `Venció hace ${-dias} días`
  if (dias === -1) return 'Venció ayer'
  if (dias === 0) return 'Vence hoy'
  if (dias === 1) return 'Vence mañana'
  return `Vence en ${dias} días`
}

export function resumen(socios: Socio[], pagos: Pago[]) {
  const mes = hoy().slice(0, 7)
  const deHoy = pagos.filter((p) => p.fecha === hoy())
  const vencidos = socios.filter((s) => estadoDe(s) === 'Vencida')
  const total = (lista: Pago[]) => lista.reduce((suma, p) => suma + p.monto, 0)

  return {
    registrados: socios.length,
    activos: socios.filter((s) => ['Al día', 'Por vencer'].includes(estadoDe(s))).length,
    vencidos: vencidos.length,
    pendiente: vencidos.reduce((suma, s) => suma + precios[s.plan], 0),
    pagosDelMes: total(pagos.filter((p) => p.fecha.startsWith(mes))),
    pagosDeHoy: total(deHoy),
    cobrosDeHoy: deHoy.length,
    /** Primero los que vencieron hace poco y los que están por vencer; los pases diarios no vencen cuota. */
    urgentes: socios
      .filter((s) => s.plan !== 'Diario' && diasHasta(s.vencimiento) <= 7)
      .sort((a, b) => Math.abs(diasHasta(a.vencimiento)) - Math.abs(diasHasta(b.vencimiento)))
      .slice(0, 4),
  }
}
