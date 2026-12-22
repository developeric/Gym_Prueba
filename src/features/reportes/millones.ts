import { pesos } from '../../lib/formato'

export const millones = (v: number) => (Math.abs(v) >= 1_000_000 ? `$${(v / 1_000_000).toLocaleString('es-AR', { maximumFractionDigits: 2 })} M` : pesos(v))
