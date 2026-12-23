import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const clave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !clave) throw new Error('Faltan las claves de Supabase en frontend/.env.local')

// La sesión se guarda en el navegador y queda abierta hasta que se cierre.
export const supabase = createClient(url, clave)
