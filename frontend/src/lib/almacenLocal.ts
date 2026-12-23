import { useSyncExternalStore } from 'react'

// Provisorio: guarda en el navegador hasta que exista Supabase.
export function crearAlmacen<T>(clave: string, esValido: (dato: unknown) => dato is T, inicial: () => T) {
  const avisos = new Set<() => void>()

  const cargar = (): T => {
    try {
      const dato: unknown = JSON.parse(localStorage.getItem(clave) ?? 'null')
      if (esValido(dato)) return dato
    } catch {
      // Sin almacenamiento o con datos dañados se usan los iniciales.
    }
    return inicial()
  }

  let valor = cargar()
  const suscribir = (avisar: () => void) => {
    avisos.add(avisar)
    return () => {
      avisos.delete(avisar)
    }
  }

  return {
    cambiar(cambio: (actual: T) => T) {
      valor = cambio(valor)
      try {
        localStorage.setItem(clave, JSON.stringify(valor))
      } catch {
        // Sin almacenamiento, el cambio dura hasta recargar.
      }
      avisos.forEach((avisar) => avisar())
    },
    useValor: () => useSyncExternalStore(suscribir, () => valor),
  }
}
