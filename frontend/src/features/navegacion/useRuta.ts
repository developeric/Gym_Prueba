import { useSyncExternalStore } from 'react'
import { conTransicion } from '../../lib/animaciones'
import { menus, type Rol, type Seccion } from './menu'

function suscribir(avisar: () => void) {
  const alCambiar = () => conTransicion(avisar)
  window.addEventListener('hashchange', alCambiar)
  return () => window.removeEventListener('hashchange', alCambiar)
}

function esRol(valor: string): valor is Rol {
  return Object.hasOwn(menus, valor)
}

export function enlace(rol: Rol, seccion = 'inicio'): string {
  return `#/${rol}/${seccion}`
}

/** Ruta en la URL (#/rol/sección): permite recargar y usar atrás/adelante. */
export function useRuta(propio: Rol): { rol: Rol; seccion: Seccion } {
  const hash = useSyncExternalStore(suscribir, () => window.location.hash)
  const [, parteRol = '', parteSeccion = ''] = hash.split('/')
  // Solo el dueño puede mirar la app como otro rol.
  const rol = propio === 'dueno' && esRol(parteRol) ? parteRol : propio
  const seccion = menus[rol].find((s) => s.id === parteSeccion) ?? menus[rol][0]
  return { rol, seccion }
}
