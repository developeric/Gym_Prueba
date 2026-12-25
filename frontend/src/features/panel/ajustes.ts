import { crearAlmacenRemoto } from '../../lib/almacenRemoto'
import { falloAlGuardar } from '../../lib/guardado'
import { supabase } from '../../lib/supabase'

export interface Ajustes {
  /** Meta mensual de cobros; null si no se cargó. */
  meta: number | null
  mostrarMeta: boolean
}

const almacen = crearAlmacenRemoto<Ajustes>()

/** Solo el dueño puede leerlos. */
export function cargarAjustes(): Promise<void> {
  return almacen.cargar(async () => {
    const { data, error } = await supabase.from('ajustes').select('meta, mostrar_meta').single<{ meta: number | null; mostrar_meta: boolean }>()
    if (error) throw new Error('No se pudo leer de Supabase', { cause: error })
    return [{ meta: data.meta, mostrarMeta: data.mostrar_meta }]
  })
}

export const vaciarAjustes = almacen.vaciar

export function useAjustes(): Ajustes {
  return almacen.useValor()[0] ?? { meta: null, mostrarMeta: false }
}

/** Devuelve el mensaje de error, o null si se guardó. */
export async function guardarAjustes({ meta, mostrarMeta }: Ajustes): Promise<string | null> {
  const { error } = await supabase.from('ajustes').update({ meta, mostrar_meta: mostrarMeta }).eq('unico', true).select('unico').single()
  if (error) return falloAlGuardar(error)
  await cargarAjustes().catch(() => {})
  return null
}
