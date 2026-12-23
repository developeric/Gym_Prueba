import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import type { Rol } from '../navegacion/menu'

export interface Usuario {
  nombre: string
  rol: Exclude<Rol, 'socio'>
}

export type Sesion =
  | { estado: 'cargando' }
  | { estado: 'afuera' }
  | { estado: 'sin-acceso' }
  | { estado: 'error' }
  | { estado: 'adentro'; usuario: Usuario }

const esRolDePersonal = (rol: unknown): rol is Usuario['rol'] => rol === 'dueno' || rol === 'recepcion' || rol === 'profesor'

export function useSesion(): Sesion {
  /** undefined: todavía no se sabe; null: nadie conectado. */
  const [id, setId] = useState<string | null>()
  const [leido, setLeido] = useState<{ id: string; sesion: Sesion }>()

  useEffect(() => {
    // Aquí no se consulta la base: Supabase se bloquea si se le llama desde este aviso.
    const { data } = supabase.auth.onAuthStateChange((_evento, sesion) => setId(sesion?.user.id ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!id) return
    let vigente = true
    void supabase
      .from('perfiles')
      .select('nombre, rol, activo')
      .eq('id', id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!vigente) return
        const sesion: Sesion = error
          ? { estado: 'error' }
          : data?.activo && esRolDePersonal(data.rol)
            ? { estado: 'adentro', usuario: { nombre: String(data.nombre), rol: data.rol } }
            : { estado: 'sin-acceso' }
        setLeido({ id, sesion })
      })
    return () => {
      vigente = false
    }
  }, [id])

  if (id === null) return { estado: 'afuera' }
  return id && leido?.id === id ? leido.sesion : { estado: 'cargando' }
}
