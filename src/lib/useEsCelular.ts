import { useSyncExternalStore } from 'react'

// El mismo corte que `sm` de Tailwind.
const consulta = window.matchMedia('(max-width: 639px)')

function suscribir(avisar: () => void) {
  consulta.addEventListener('change', avisar)
  return () => consulta.removeEventListener('change', avisar)
}

export function useEsCelular(): boolean {
  return useSyncExternalStore(suscribir, () => consulta.matches)
}
