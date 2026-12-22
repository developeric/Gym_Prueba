import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

// La clave y el valor inicial también están en index.html.
const CLAVE = 'animaciones'
const avisos = new Set<() => void>()

export function hayAnimaciones(): boolean {
  return document.documentElement.dataset.animaciones !== 'no'
}

function suscribir(avisar: () => void) {
  avisos.add(avisar)
  return () => {
    avisos.delete(avisar)
  }
}

/** Aplica un cambio de pantalla con desenfoque y fundido, si están activadas. */
export function conTransicion(cambio: () => void): void {
  if (!hayAnimaciones() || !('startViewTransition' in document)) {
    cambio()
    return
  }
  document.startViewTransition(() => flushSync(cambio))
}

export function useAnimaciones(): { activas: boolean; alternar: () => void } {
  const activas = useSyncExternalStore(suscribir, hayAnimaciones)

  const alternar = () => {
    const valor = activas ? 'no' : 'si'
    document.documentElement.dataset.animaciones = valor
    try {
      localStorage.setItem(CLAVE, valor)
    } catch {
      // Sin almacenamiento, la elección dura hasta recargar.
    }
    avisos.forEach((avisar) => avisar())
  }

  return { activas, alternar }
}
