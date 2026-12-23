import { crearAlmacenRemoto, todasLasFilas } from '../../lib/almacenRemoto'
import { supabase } from '../../lib/supabase'
import { planes, type Plan, type Socio } from './tipos'

interface Fila {
  numero: number
  dni: string | null
  nombre: string
  telefono: string
  plan: string
  vencimiento: string
  ultimo_pago: string | null
  alta: string | null
  baja: string | null
  /** Falta hasta aplicar la migración del pase Diario. */
  pase_hasta?: string | null
}

// Todas, para que la app funcione tenga o no la base las columnas más nuevas.
const COLUMNAS = '*'

const almacen = crearAlmacenRemoto<Socio>()

const aSocio = (f: Fila): Socio => ({
  numero: f.numero,
  dni: f.dni ?? '',
  nombre: f.nombre,
  telefono: f.telefono,
  plan: planes.find((p) => p === f.plan) ?? '6 días',
  vencimiento: f.vencimiento,
  ultimoPago: f.ultimo_pago ?? '',
  alta: f.alta ?? undefined,
  baja: f.baja ?? undefined,
  paseHasta: f.pase_hasta ?? undefined,
})

/** El número va aparte: en un alta lo pone la base y después no se cambia. */
const aFila = (s: Omit<Socio, 'numero'>) => ({
  dni: s.dni || null,
  nombre: s.nombre,
  telefono: s.telefono,
  plan: s.plan,
  vencimiento: s.vencimiento,
  ultimo_pago: s.ultimoPago || null,
  alta: s.alta ?? null,
  baja: s.baja ?? null,
})

export function mensajeDeError(error: { code?: string; message?: string }): string {
  if (error.code === '23505') {
    return error.message?.includes('dni') ? 'Ya hay un cliente con ese DNI.' : 'Ese número de cliente ya está usado. Vuelve a intentarlo.'
  }
  if (error.code === '42501') return 'Tu cuenta no tiene permiso para hacer esto.'
  return 'No se pudo guardar. Revisa internet y vuelve a probar.'
}

/** El profesor solo recibe número, nombre y si está activo: el resto queda en blanco. */
export function cargarSocios(soloNombres: boolean): Promise<void> {
  return almacen.cargar(async () => {
    if (!soloNombres) {
      const filas = await todasLasFilas<Fila>((desde, hasta) => supabase.from('socios').select(COLUMNAS).order('numero').range(desde, hasta))
      return filas.map(aSocio)
    }
    const filas = await todasLasFilas<{ numero: number; nombre: string; activo: boolean }>((desde, hasta) =>
      supabase.rpc('lista_de_socios').range(desde, hasta),
    )
    return filas.map((f) =>
      aSocio({ ...f, dni: null, telefono: '', plan: '', vencimiento: '', ultimo_pago: null, alta: null, baja: f.activo ? null : '-' }),
    )
  })
}

export const vaciarSocios = almacen.vaciar

/** Trae lo último sin interrumpir: si falla, quedan los datos que había. */
export const refrescarSocios = () => cargarSocios(false).catch(() => {})

export async function crearSocio(nuevo: Omit<Socio, 'numero'>): Promise<{ socio: Socio } | { error: string }> {
  const { data, error } = await supabase.from('socios').insert(aFila(nuevo)).select(COLUMNAS).single<Fila>()
  if (error) return { error: mensajeDeError(error) }
  await refrescarSocios()
  return { socio: aSocio(data) }
}

async function escribir(socio: Socio): Promise<string | null> {
  const { error } = await supabase.from('socios').update(aFila(socio)).eq('numero', socio.numero).select('numero').single()
  return error ? mensajeDeError(error) : null
}

/** Devuelve el mensaje de error, o null si se guardó. */
export async function actualizarSocio(socio: Socio): Promise<string | null> {
  const error = await escribir(socio)
  if (!error) await refrescarSocios()
  return error
}

/** Cambia solo el plan, sin pisar lo demás que se haya editado en otra PC. */
export async function cambiarPlan(numero: number, plan: Plan): Promise<string | null> {
  const { error } = await supabase.from('socios').update({ plan }).eq('numero', numero).select('numero').single()
  if (error) return mensajeDeError(error)
  await refrescarSocios()
  return null
}

/** Primero las altas (entran todas o ninguna) y después los cambios, de a uno. */
export async function importarSocios(nuevos: Socio[], cambiados: Socio[]): Promise<string | null> {
  if (nuevos.length > 0) {
    const { error } = await supabase.from('socios').insert(nuevos.map((s) => ({ ...aFila(s), numero: s.numero })))
    if (error) return `No se importó nada. ${mensajeDeError(error)}`
  }
  let hechos = 0
  let fallo: string | null = null
  for (const socio of cambiados) {
    fallo = await escribir(socio)
    if (fallo) break
    hechos++
  }
  await refrescarSocios()
  return fallo && `Se crearon ${nuevos.length} y se actualizaron ${hechos} de ${cambiados.length}. ${fallo} Puedes volver a importar el archivo.`
}

export function siguienteNumero(lista: Socio[]): number {
  return Math.max(0, ...lista.map((s) => s.numero)) + 1
}

/** Incluye los dados de baja: para nombres de pagos anteriores, numeración y Excel. */
export const useTodosLosSocios = almacen.useValor

/** Solo los activos. */
export function useSocios(): Socio[] {
  return useTodosLosSocios().filter((s) => !s.baja)
}
