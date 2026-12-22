import { diasHasta, hoy, sumarMeses } from '../../lib/fechas'
import type { Plan, Socio } from './tipos'

// Precios de ejemplo: falta definir los reales.
export const precios: Record<Plan, number> = { Mensual: 25_000, Trimestral: 66_000, Anual: 240_000 }
export const meses: Record<Plan, number> = { Mensual: 1, Trimestral: 3, Anual: 12 }

export type Estado = 'Vencida' | 'Por vencer' | 'Al día'

export function estadoDe(socio: Socio): Estado {
  const dias = diasHasta(socio.vencimiento)
  if (dias < 0) return 'Vencida'
  return dias <= 7 ? 'Por vencer' : 'Al día'
}

export function textoVencimiento(socio: Socio): string {
  const dias = diasHasta(socio.vencimiento)
  if (dias < -1) return `Venció hace ${-dias} días`
  if (dias === -1) return 'Venció ayer'
  if (dias === 0) return 'Vence hoy'
  if (dias === 1) return 'Vence mañana'
  return `Vence en ${dias} días`
}

/** Extiende el vencimiento desde hoy, o desde la fecha actual si todavía no llegó. */
export function registrarPago(socio: Socio): Socio {
  const desde = socio.vencimiento > hoy() ? socio.vencimiento : hoy()
  return { ...socio, vencimiento: sumarMeses(desde, meses[socio.plan]), ultimoPago: hoy() }
}

export function resumen(socios: Socio[]) {
  const mes = hoy().slice(0, 7)
  const pagaronEsteMes = socios.filter((s) => s.ultimoPago.startsWith(mes))
  const pagaronHoy = socios.filter((s) => s.ultimoPago === hoy())
  const vencidos = socios.filter((s) => estadoDe(s) === 'Vencida')
  const total = (lista: Socio[]) => lista.reduce((suma, s) => suma + precios[s.plan], 0)

  return {
    registrados: socios.length,
    activos: socios.length - vencidos.length,
    vencidos: vencidos.length,
    pendiente: total(vencidos),
    pagosDelMes: total(pagaronEsteMes),
    pagosDeHoy: total(pagaronHoy),
    cobrosDeHoy: pagaronHoy.length,
    /** Primero los que vencieron hace poco y los que están por vencer. */
    urgentes: socios
      .filter((s) => diasHasta(s.vencimiento) <= 7)
      .sort((a, b) => Math.abs(diasHasta(a.vencimiento)) - Math.abs(diasHasta(b.vencimiento)))
      .slice(0, 4),
  }
}
