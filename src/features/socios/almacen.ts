import { useSyncExternalStore } from 'react'
import { sociosDeEjemplo } from './datos'
import { planes, type Socio } from './tipos'

// Provisorio: la lista vive en el navegador hasta que exista Supabase.
const CLAVE = 'socios'
const avisos = new Set<() => void>()

function esSocio(valor: unknown): valor is Socio {
  if (typeof valor !== 'object' || valor === null) return false
  const s = valor as Record<string, unknown>
  return (
    typeof s.numero === 'number' &&
    typeof s.nombre === 'string' &&
    typeof s.telefono === 'string' &&
    planes.some((p) => p === s.plan) &&
    typeof s.vencimiento === 'string' &&
    typeof s.ultimoPago === 'string'
  )
}

/** Las listas guardadas con los planes anteriores pasan a "6 días" sin perder socios. */
function actualizarPlan(valor: unknown): unknown {
  if (typeof valor !== 'object' || valor === null || !('plan' in valor)) return valor
  return ['Mensual', 'Trimestral', 'Anual'].includes(String(valor.plan)) ? { ...valor, plan: '6 días' } : valor
}

function leer(): Socio[] {
  try {
    const datos: unknown = JSON.parse(localStorage.getItem(CLAVE) ?? 'null')
    if (Array.isArray(datos)) {
      const lista = datos.map(actualizarPlan)
      if (lista.every(esSocio)) return lista
    }
  } catch {
    // Sin almacenamiento o con datos dañados se usan los de ejemplo.
  }
  return sociosDeEjemplo
}

let socios = leer()

function suscribir(avisar: () => void) {
  avisos.add(avisar)
  return () => {
    avisos.delete(avisar)
  }
}

/** Agrega o actualiza por número de socio. Devuelve false si no se pudo guardar. */
export function guardarSocios(cambios: Socio[]): boolean {
  const porNumero = new Map(socios.map((s) => [s.numero, s]))
  for (const s of cambios) porNumero.set(s.numero, s)
  socios = [...porNumero.values()].sort((a, b) => a.numero - b.numero)
  avisos.forEach((avisar) => avisar())
  try {
    localStorage.setItem(CLAVE, JSON.stringify(socios))
    return true
  } catch {
    return false
  }
}

export function siguienteNumero(lista: Socio[]): number {
  return Math.max(0, ...lista.map((s) => s.numero)) + 1
}

/** Incluye los dados de baja: para nombres de pagos anteriores, numeración y Excel. */
export function useTodosLosSocios(): Socio[] {
  return useSyncExternalStore(suscribir, () => socios)
}

/** Solo los activos. */
export function useSocios(): Socio[] {
  return useTodosLosSocios().filter((s) => !s.baja)
}
