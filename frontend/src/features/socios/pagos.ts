import { crearAlmacenRemoto, todasLasFilas } from '../../lib/almacenRemoto'
import { supabase } from '../../lib/supabase'
import type { Medio } from '../caja/datos'
import { mensajeDeError, refrescarSocios } from './almacen'

export interface Pago {
  numero: number
  /** AAAA-MM-DD */
  fecha: string
  monto: number
  medio: Medio
  /** HH:MM */
  hora: string
}

interface Fila {
  socio_numero: number
  fecha: string
  hora: string
  monto: number
  medio: Medio
}

const almacen = crearAlmacenRemoto<Pago>()

export function cargarPagos(): Promise<void> {
  return almacen.cargar(async () => {
    const filas = await todasLasFilas<Fila>((desde, hasta) =>
      // El orden por id desempata, para que las tandas no repitan ni salteen pagos.
      supabase.from('pagos').select('socio_numero, fecha, hora, monto, medio').order('fecha').order('id').range(desde, hasta),
    )
    return filas.map((f) => ({ numero: f.socio_numero, fecha: f.fecha, hora: f.hora.slice(0, 5), monto: f.monto, medio: f.medio }))
  })
}

export const vaciarPagos = almacen.vaciar

/** La base cobra el plan y corre el vencimiento. Devuelve el mensaje de error, o null si se cobró. */
export async function cobrar(numero: number, medio: Medio): Promise<string | null> {
  const { error } = await supabase.rpc('cobrar', { p_numero: numero, p_medio: medio })
  if (error) return mensajeDeError(error)
  await Promise.all([refrescarSocios(), cargarPagos().catch(() => {})])
  return null
}

export const usePagos = almacen.useValor
