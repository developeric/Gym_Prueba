import { pesos } from '../../lib/formato'

export function textoDiferencia(diferencia: number): string {
  if (diferencia === 0) return 'La caja cierra justo'
  return diferencia > 0 ? `Sobran ${pesos(diferencia)}` : `Faltan ${pesos(-diferencia)}`
}
