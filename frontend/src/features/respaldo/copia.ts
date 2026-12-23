// Copia de todo lo guardado en el navegador, para llevarlo a otra PC. Con Supabase deja de hacer falta.
import { hoy } from '../../lib/fechas'

const claves = ['socios', 'pagos', 'ingresos', 'movimientos', 'cierres', 'clases', 'inscripciones', 'presentes', 'rutinas'] as const

export interface Copia {
  app: 'gimnasio'
  version: 1
  /** AAAA-MM-DD */
  fecha: string
  /** Lo que nunca se modificó va en null: la app usa sus ejemplos. */
  datos: Record<string, unknown>
}

export function crearCopia(): Copia {
  const datos = Object.fromEntries(claves.map((c) => [c, JSON.parse(localStorage.getItem(c) ?? 'null') as unknown]))
  return { app: 'gimnasio', version: 1, fecha: hoy(), datos }
}

export function descargarCopia(): void {
  const enlace = document.createElement('a')
  enlace.href = URL.createObjectURL(new Blob([JSON.stringify(crearCopia())], { type: 'application/json' }))
  enlace.download = `gimnasio-respaldo-${hoy()}.json`
  enlace.click()
  URL.revokeObjectURL(enlace.href)
}

const esObjeto = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)

/** Devuelve null si el archivo no es una copia de la app. */
export function leerCopia(texto: string): Copia | null {
  try {
    const c: unknown = JSON.parse(texto)
    if (!esObjeto(c) || c.app !== 'gimnasio' || c.version !== 1 || typeof c.fecha !== 'string' || !esObjeto(c.datos)) return null
    const datos = c.datos
    const valida = claves.every((k) => datos[k] === null || (k === 'rutinas' ? esObjeto(datos[k]) : Array.isArray(datos[k])))
    return valida ? { app: 'gimnasio', version: 1, fecha: c.fecha, datos } : null
  } catch {
    return null
  }
}

function escribir(datos: Record<string, unknown>): void {
  for (const c of claves) {
    if (datos[c] === null) localStorage.removeItem(c)
    else localStorage.setItem(c, JSON.stringify(datos[c]))
  }
}

/** Reemplaza todos los datos. Si no entran, deja los que había. Después hay que recargar la página. */
export function restaurar(copia: Copia): boolean {
  const anterior = crearCopia().datos
  try {
    escribir(copia.datos)
    return true
  } catch {
    escribir(anterior)
    return false
  }
}
