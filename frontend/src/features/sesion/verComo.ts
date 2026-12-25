import { useSyncExternalStore } from 'react'
import { useClases } from '../clases/almacen'
import { useSocios } from '../socios/almacen'

// Qué profesor y qué cliente muestran esas vistas. El dueño los elige en Ajustes;
// un profesor con cuenta se ve siempre a sí mismo.
interface Visto {
  propio?: string
  profesor?: string
  socio?: number
}

let visto: Visto = {}
const avisos = new Set<() => void>()

function suscribir(avisar: () => void) {
  avisos.add(avisar)
  return () => {
    avisos.delete(avisar)
  }
}

export function ver(cambio: Visto): void {
  visto = { ...visto, ...cambio }
  avisos.forEach((avisar) => avisar())
}

export function olvidarVistas(): void {
  visto = {}
  avisos.forEach((avisar) => avisar())
}

const useVisto = () => useSyncExternalStore(suscribir, () => visto)

export const mismoNombre = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

/** Nombre del profesor conectado; undefined si no entró un profesor. */
export const useCuentaProfesor = () => useVisto().propio

/** Profesores que dan alguna clase. */
export function useProfesores(): string[] {
  return [...new Set(useClases().map((c) => c.profesor))].sort((a, b) => a.localeCompare(b))
}

export function useProfesorVisto(): string | undefined {
  const { propio, profesor } = useVisto()
  const profesores = useProfesores()
  return propio ?? profesores.find((p) => p === profesor) ?? profesores[0]
}

export function useSocioVisto() {
  const { socio } = useVisto()
  const socios = useSocios()
  return socios.find((s) => s.numero === socio) ?? socios[0]
}
