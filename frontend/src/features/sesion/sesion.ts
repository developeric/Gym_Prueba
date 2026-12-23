import { supabase } from '../../lib/supabase'

/** Supabase pide un correo: cada DNI es por dentro un usuario `DNI@gimnasio.local`. */
const correoDe = (dni: string) => `${dni.replace(/\D/g, '')}@gimnasio.local`

/** Devuelve el mensaje de error, o null si entró. */
export async function ingresar(dni: string, clave: string): Promise<string | null> {
  const { error } = await supabase.auth.signInWithPassword({ email: correoDe(dni), password: clave })
  if (!error) return null
  return error.code === 'invalid_credentials' ? 'El DNI o la contraseña no son correctos.' : 'No se pudo conectar. Revisa internet y vuelve a probar.'
}

export async function cerrarSesion(): Promise<void> {
  // Solo este equipo: no corta la sesión de los demás.
  await supabase.auth.signOut({ scope: 'local' })
}
