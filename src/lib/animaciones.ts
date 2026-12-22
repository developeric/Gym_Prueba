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

/**
 * Aplica un cambio de pantalla con desenfoque y fundido, si están activadas.
 * Con `soloMover`, los elementos se deslizan a su lugar sin desenfocar la pantalla.
 */
export function conTransicion(cambio: () => void, soloMover = false): void {
  if (!hayAnimaciones() || !('startViewTransition' in document)) {
    cambio()
    return
  }
  const raiz = document.documentElement
  if (soloMover) raiz.dataset.transicion = 'mover'
  const transicion = document.startViewTransition(() => flushSync(cambio))
  const limpiar = () => {
    delete raiz.dataset.transicion
  }
  transicion.finished.then(limpiar, limpiar)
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
