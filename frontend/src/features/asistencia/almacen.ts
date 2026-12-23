import { useSyncExternalStore } from 'react'
import { aTexto, hoy } from '../../lib/fechas'

export interface Ingreso {
  numero: number
  /** Momento del ingreso en milisegundos. */
  momento: number
}

// Provisorio: los ingresos viven en el navegador hasta que exista Supabase.
const CLAVE = 'ingresos'
const avisos = new Set<() => void>()

// Ejemplo inicial: [número de socio, hace cuántos minutos].
const muestra: [number, number][] = [
  [3, 8], [2, 15], [6, 30], [7, 46], [8, 59], [9, 72], [11, 85], [14, 110], [15, 130], [17, 155], [18, 190], [21, 220],
]

function esIngreso(valor: unknown): valor is Ingreso {
  if (typeof valor !== 'object' || valor === null) return false
  const i = valor as Record<string, unknown>
  return typeof i.numero === 'number' && typeof i.momento === 'number'
}

function leer(): Ingreso[] {
  try {
    const datos: unknown = JSON.parse(localStorage.getItem(CLAVE) ?? 'null')
    if (Array.isArray(datos) && datos.every(esIngreso)) return datos
  } catch {
    // Sin almacenamiento o con datos dañados se usan los de ejemplo.
  }
  return muestra.map(([numero, minutos]) => ({ numero, momento: Date.now() - minutos * 60_000 }))
}

/** Del más reciente al más antiguo. */
let ingresos = leer()

function suscribir(avisar: () => void) {
  avisos.add(avisar)
  return () => {
    avisos.delete(avisar)
  }
}

const diaDe = (ingreso: Ingreso) => aTexto(new Date(ingreso.momento))

/** Lunes de la semana actual. */
function inicioDeSemana(): string {
  const fecha = new Date()
  fecha.setDate(fecha.getDate() - ((fecha.getDay() + 6) % 7))
  return aTexto(fecha)
}

/** Días distintos de esta semana, antes de hoy, en los que ingresó el socio. */
export function diasPreviosDeLaSemana(numero: number): number {
  const lunes = inicioDeSemana()
  const dias = ingresos.filter((i) => i.numero === numero).map(diaDe)
  return new Set(dias.filter((d) => d >= lunes && d < hoy())).size
}

/** Devuelve false si el socio ya ingresó hoy: no se cuenta dos veces. */
export function registrarIngreso(numero: number): boolean {
  if (ingresos.some((i) => i.numero === numero && diaDe(i) === hoy())) return false
  ingresos = [{ numero, momento: Date.now() }, ...ingresos]
  try {
    localStorage.setItem(CLAVE, JSON.stringify(ingresos))
  } catch {
    // Sin almacenamiento, el registro dura hasta recargar.
  }
  avisos.forEach((avisar) => avisar())
  return true
}

export function useIngresos(): Ingreso[] {
  return useSyncExternalStore(suscribir, () => ingresos)
}

export function useIngresosDeHoy(): Ingreso[] {
  return useIngresos().filter((i) => diaDe(i) === hoy())
}
