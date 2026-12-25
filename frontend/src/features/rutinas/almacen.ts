import { crearAlmacenRemoto, todasLasFilas } from '../../lib/almacenRemoto'
import { falloAlGuardar } from '../../lib/guardado'
import { supabase } from '../../lib/supabase'
import type { Ejercicio, Rutinas } from './datos'

type Fila = Ejercicio & { socio_numero: number; dia: number }

const filas = crearAlmacenRemoto<Fila>()

/** En el orden en que se agregaron. */
export function cargarRutinas(): Promise<void> {
  return filas.cargar(() =>
    todasLasFilas<Fila>((desde, hasta) =>
      supabase.from('rutina_ejercicios').select('id, socio_numero, dia, nombre, grupo, series, repeticiones, peso').order('creado').order('id').range(desde, hasta),
    ),
  )
}

export const vaciarRutinas = filas.vaciar

export function useRutinas(): Rutinas {
  const rutinas: Rutinas = {}
  for (const { socio_numero, dia, ...ejercicio } of filas.useValor()) ((rutinas[socio_numero] ??= {})[dia] ??= []).push(ejercicio)
  return rutinas
}

// Devuelven el mensaje de error, o null si se guardó.

async function terminar(error: { code?: string } | null): Promise<string | null> {
  if (error) return falloAlGuardar(error)
  await cargarRutinas().catch(() => {})
  return null
}

export async function agregarEjercicio(numero: number, dia: number, ejercicio: Omit<Ejercicio, 'id'>): Promise<string | null> {
  return terminar((await supabase.from('rutina_ejercicios').insert({ ...ejercicio, socio_numero: numero, dia })).error)
}

export async function quitarEjercicio(id: string): Promise<string | null> {
  return terminar((await supabase.from('rutina_ejercicios').delete().eq('id', id)).error)
}
