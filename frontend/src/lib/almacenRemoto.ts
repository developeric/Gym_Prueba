import { useSyncExternalStore } from 'react'

const TANDA = 1000

/** Supabase entrega como mucho mil filas por consulta: se piden por tandas. */
export async function todasLasFilas<T>(pedir: (desde: number, hasta: number) => PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[]> {
  const filas: T[] = []
  for (;;) {
    const { data, error } = await pedir(filas.length, filas.length + TANDA - 1)
    if (error || !data) throw new Error('No se pudo leer de Supabase', { cause: error })
    if (data.length === 0) return filas
    filas.push(...data)
  }
}

/** Una lista traída de Supabase y compartida entre pantallas. */
export function crearAlmacenRemoto<T>() {
  const vacio: T[] = []
  let valor = vacio
  /** Sirve para descartar respuestas que llegan tarde o después de cerrar sesión. */
  let pedido = 0
  const avisos = new Set<() => void>()
  const poner = (nuevo: T[]) => {
    valor = nuevo
    avisos.forEach((avisar) => avisar())
  }
  const suscribir = (avisar: () => void) => {
    avisos.add(avisar)
    return () => {
      avisos.delete(avisar)
    }
  }

  return {
    async cargar(leer: () => Promise<T[]>) {
      const mio = ++pedido
      const nuevo = await leer()
      if (mio === pedido) poner(nuevo)
    },
    /** Muestra el cambio antes de que responda la base; la próxima carga lo confirma. */
    cambiar(cambio: (actual: T[]) => T[]) {
      pedido++
      poner(cambio(valor))
    },
    vaciar() {
      pedido++
      poner(vacio)
    },
    useValor: () => useSyncExternalStore(suscribir, () => valor),
  }
}
