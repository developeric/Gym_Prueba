import { useSyncExternalStore } from 'react'
import { conTransicion } from '../../lib/animaciones'

// Se guarda en el equipo: recargar la página o apagar la tablet no saca del autoservicio.
const CLAVE = 'autoservicio'
const avisos = new Set<() => void>()

function leer(): boolean {
  try {
    return localStorage.getItem(CLAVE) === 'si'
  } catch {
    return false
  }
}

let activo = leer()

function suscribir(avisar: () => void) {
  avisos.add(avisar)
  return () => {
    avisos.delete(avisar)
  }
}

export function ponerAutoservicio(valor: boolean): void {
  activo = valor
  try {
    if (valor) localStorage.setItem(CLAVE, 'si')
    else localStorage.removeItem(CLAVE)
  } catch {
    // Sin almacenamiento, el modo dura hasta recargar.
  }
  conTransicion(() => avisos.forEach((avisar) => avisar()))
}

export const useAutoservicio = () => useSyncExternalStore(suscribir, () => activo)
