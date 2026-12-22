import { useSyncExternalStore } from 'react'
import { hoy } from '../../lib/fechas'
import { guardarSocios, useSocios } from './almacen'
import { precios, registrarPago } from './cuotas'
import type { Socio } from './tipos'

export interface Pago {
  numero: number
  /** AAAA-MM-DD */
  fecha: string
  monto: number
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
export function cobrar(socio: Socio): boolean {
  pagos = [...pagos, { numero: socio.numero, fecha: hoy(), monto: precios[socio.plan] }]
  let anotado = true
  try {
    localStorage.setItem(CLAVE, JSON.stringify(pagos))
  } catch {
    anotado = false
  }
  avisos.forEach((avisar) => avisar())
  return guardarSocios([registrarPago(socio)]) && anotado
}

/** Los cobros anotados, más el último pago de quienes no tienen anotación (ejemplos e importados). */
export function usePagos(): Pago[] {
  const anotados = useSyncExternalStore(suscribir, () => pagos)
  const socios = useSocios()
  const otros = socios
    .filter((s) => s.ultimoPago && !anotados.some((p) => p.numero === s.numero && p.fecha === s.ultimoPago))
    .map((s) => ({ numero: s.numero, fecha: s.ultimoPago, monto: precios[s.plan] }))
  return [...anotados, ...otros]
}
