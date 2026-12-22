import { crearAlmacen } from '../../lib/almacenLocal'
import { grupos, rutinasDeEjemplo, type Ejercicio, type Rutinas } from './datos'

function esEjercicio(x: unknown): x is Ejercicio {
  if (typeof x !== 'object' || x === null) return false
  const e = x as Record<string, unknown>
  return (
    typeof e.id === 'string' &&
    typeof e.nombre === 'string' &&
    grupos.some((g) => g === e.grupo) &&
    typeof e.series === 'number' &&
    typeof e.repeticiones === 'number' &&
    typeof e.peso === 'number'
  )
}

const esRutinas = (dato: unknown): dato is Rutinas =>
  typeof dato === 'object' &&
  dato !== null &&
  Object.values(dato).every(
    (porDia) => typeof porDia === 'object' && porDia !== null && Object.values(porDia).every((l) => Array.isArray(l) && l.every(esEjercicio)),
  )

const rutinas = crearAlmacen('rutinas', esRutinas, () => rutinasDeEjemplo)

export const useRutinas = rutinas.useValor

export function cambiarDia(numero: number, dia: number, cambio: (lista: Ejercicio[]) => Ejercicio[]): void {
  rutinas.cambiar((todas) => ({ ...todas, [numero]: { ...todas[numero], [dia]: cambio(todas[numero]?.[dia] ?? []) } }))
}
