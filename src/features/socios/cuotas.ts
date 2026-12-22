import { diasHasta, hoy, sumarMeses } from '../../lib/fechas'
import type { Pago } from './pagos'
import type { Plan, Socio } from './tipos'

// Diario por día; 3 y 6 días, por mes.
export const precios: Record<Plan, number> = { Diario: 10_000, '3 días': 30_000, '6 días': 50_000 }

export type Estado = 'Vencida' | 'Por vencer' | 'Al día' | 'Sin pase'

/** El plan Diario es un pase por el día; los otros son cuotas mensuales. */
export function estadoDe(socio: Socio): Estado {
  const dias = diasHasta(socio.vencimiento)
  if (socio.plan === 'Diario') return dias >= 0 ? 'Al día' : 'Sin pase'
  if (dias < 0) return 'Vencida'
  return dias <= 7 ? 'Por vencer' : 'Al día'
}

export function textoVencimiento(socio: Socio): string {
  const dias = diasHasta(socio.vencimiento)
  if (socio.plan === 'Diario') return dias >= 0 ? 'Pase de hoy pagado' : 'Sin pase para hoy'
  if (!socio.ultimoPago && dias < 0) return 'Todavía no pagó'
  if (dias < -1) return `Venció hace ${-dias} días`
  if (dias === -1) return 'Venció ayer'
  if (dias === 0) return 'Vence hoy'
  if (dias === 1) return 'Vence mañana'
  return `Vence en ${dias} días`
}

/** El pase vale hoy; la cuota suma un mes desde hoy, o desde el vencimiento si todavía no llegó. */
export function registrarPago(socio: Socio): Socio {
  if (socio.plan === 'Diario') return { ...socio, vencimiento: hoy(), ultimoPago: hoy() }
  const desde = socio.vencimiento > hoy() ? socio.vencimiento : hoy()
  return { ...socio, vencimiento: sumarMeses(desde, 1), ultimoPago: hoy() }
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
