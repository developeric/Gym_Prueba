import { useSyncExternalStore } from 'react'
import { hoy } from '../../lib/fechas'
import { horaActual } from '../../lib/horario'
import type { Medio } from '../caja/datos'
import { guardarSocios, useTodosLosSocios } from './almacen'
import { precios, registrarPago } from './cuotas'
import type { Socio } from './tipos'

export interface Pago {
  numero: number
  /** AAAA-MM-DD */
  fecha: string
  monto: number
  medio?: Medio
  /** HH:MM */
  hora?: string
}

// Provisorio: los cobros viven en el navegador hasta que exista Supabase.
const CLAVE = 'pagos'
const avisos = new Set<() => void>()

function esPago(valor: unknown): valor is Pago {
  if (typeof valor !== 'object' || valor === null) return false
  const p = valor as Record<string, unknown>
  return typeof p.numero === 'number' && typeof p.fecha === 'string' && typeof p.monto === 'number'
}

function leer(): Pago[] {
  try {
    const datos: unknown = JSON.parse(localStorage.getItem(CLAVE) ?? '[]')
    if (Array.isArray(datos) && datos.every(esPago)) return datos
  } catch {
    // Sin almacenamiento o con datos dañados se empieza sin registro.
  }
  return []
}

let pagos = leer()

function suscribir(avisar: () => void) {
  avisos.add(avisar)
  return () => {
    avisos.delete(avisar)
  }
}

/** Cobra el plan del socio y lo anota. Devuelve false si no se pudo guardar. */
export function cobrar(socio: Socio, medio: Medio): boolean {
  pagos = [...pagos, { numero: socio.numero, fecha: hoy(), monto: precios[socio.plan], medio, hora: horaActual() }]
  let anotado = true
  try {
    localStorage.setItem(CLAVE, JSON.stringify(pagos))
  } catch {
    anotado = false
  }
  avisos.forEach((avisar) => avisar())
  return guardarSocios([registrarPago(socio)]) && anotado
}

/** Hora inventada, siempre igual para el mismo cliente. */
const horaDeEjemplo = (numero: number) => `${String(8 + ((numero * 7) % 13)).padStart(2, '0')}:${String((numero * 17) % 60).padStart(2, '0')}`

/** Los cobros anotados, más el último pago de quienes no tienen anotación (ejemplos e importados). */
export function usePagos(): Required<Pago>[] {
  const anotados = useSyncExternalStore(suscribir, () => pagos)
  const socios = useTodosLosSocios()
  const otros: Pago[] = socios
    .filter((s) => s.ultimoPago && !anotados.some((p) => p.numero === s.numero && p.fecha === s.ultimoPago))
    .map((s) => ({ numero: s.numero, fecha: s.ultimoPago, monto: precios[s.plan] }))
  // A los que no tienen medio u hora se les completa con un ejemplo.
  return [...anotados, ...otros].map((p) => ({ medio: 'Efectivo' as const, hora: horaDeEjemplo(p.numero), ...p }))
}
