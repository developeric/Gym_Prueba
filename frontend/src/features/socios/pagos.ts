import { crearAlmacenRemoto, todasLasFilas } from '../../lib/almacenRemoto'
import { supabase } from '../../lib/supabase'
import type { Medio } from '../caja/datos'
import { mensajeDeError, refrescarSocios } from './almacen'
import type { Plan } from './tipos'

export interface Pago {
  id: string
  numero: number
  /** AAAA-MM-DD */
  fecha: string
  monto: number
  medio: Medio
  /** HH:MM */
  hora: string
  anulado?: { nombre: string; momento: number }
}

interface Fila {
  id: string
  /** Faltan hasta aplicar la migración que anula cobros. */
  anulado_en?: string | null
  anulado_nombre?: string | null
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
      supabase.from('pagos').select('*').order('fecha').order('id').range(desde, hasta),
    )
    return filas.map((f) => ({
      id: f.id,
      numero: f.socio_numero,
      fecha: f.fecha,
      hora: f.hora.slice(0, 5),
      monto: f.monto,
      medio: f.medio,
      anulado: f.anulado_en ? { nombre: f.anulado_nombre ?? '', momento: Date.parse(f.anulado_en) } : undefined,
    }))
  })
}

export const vaciarPagos = almacen.vaciar

/** La base cambia el plan si hace falta, cobra y corre el vencimiento. Devuelve el mensaje de error, o null si se cobró. */
export async function cobrar(numero: number, medio: Medio, plan: Plan): Promise<string | null> {
  const { error } = await supabase.rpc('cobrar', { p_numero: numero, p_medio: medio, p_plan: plan })
  if (error) return error.code === 'P0001' ? `No se pudo cobrar: ${error.message}.` : mensajeDeError(error)
  await Promise.all([refrescarSocios(), cargarPagos().catch(() => {})])
  return null
}

export async function anularPago(id: string): Promise<string | null> {
  const { error } = await supabase.rpc('anular_pago', { p_id: id })
  if (error) return error.code === 'P0001' ? `${error.message}.` : mensajeDeError(error)
  await Promise.all([refrescarSocios(), cargarPagos().catch(() => {})])
  return null
}

/** Con los anulados, para la caja y el historial. */
export const useTodosLosPagos = almacen.useValor

/** Solo los que cuentan. */
export const usePagos = () => useTodosLosPagos().filter((p) => !p.anulado)

/** Solo se puede anular el último cobro vigente de cada socio. La lista viene ordenada por fecha. */
export function idsAnulables(pagos: Pago[]): Set<string> {
  const ultimos = new Map<number, Pago>()
  for (const p of pagos) {
    const previo = ultimos.get(p.numero)
    if (!p.anulado && (!previo || `${p.fecha} ${p.hora}` >= `${previo.fecha} ${previo.hora}`)) ultimos.set(p.numero, p)
  }
  return new Set([...ultimos.values()].map((p) => p.id))
}
