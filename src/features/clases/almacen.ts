import { crearAlmacen } from '../../lib/almacenLocal'
import { diaDeHoy, esDomingo, fechasDeLaSemana } from '../../lib/semana'
import { clasesDeEjemplo, PROFESOR_DEMO, type Clase, type Inscripcion } from './datos'

function listaDe<T>(campos: Record<string, 'string' | 'number'>) {
  return (dato: unknown): dato is T[] =>
    Array.isArray(dato) &&
    dato.every(
      (x: unknown) => typeof x === 'object' && x !== null && Object.entries(campos).every(([c, tipo]) => typeof (x as Record<string, unknown>)[c] === tipo),
    )
}

export const delDia = (lista: Clase[], dia: number) => lista.filter((c) => c.dia === dia).sort((a, b) => a.hora.localeCompare(b.hora))

const clases = crearAlmacen('clases', listaDe<Clase>({ id: 'string', nombre: 'string', profesor: 'string', dia: 'number', hora: 'string' }), () => clasesDeEjemplo)
const esAsistencia = listaDe<Inscripcion>({ claseId: 'string', numero: 'number', fecha: 'string' })

/** Ejemplo: anotados de hoy en las clases del profesor de muestra. */
function inscripcionesDeEjemplo(): Inscripcion[] {
  if (esDomingo()) return []
  const fecha = fechasDeLaSemana()[diaDeHoy()]
  return delDia(clasesDeEjemplo, diaDeHoy())
    .filter((c) => c.profesor === PROFESOR_DEMO)
    .flatMap((c) => [1, 2, 3, 4, 5, 7, 8, 9].map((numero) => ({ claseId: c.id, numero, fecha })))
}

const inscripciones = crearAlmacen('inscripciones', esAsistencia, inscripcionesDeEjemplo)
const presentes = crearAlmacen('presentes', esAsistencia, () => [])

export const useClases = clases.useValor
export const useInscripciones = inscripciones.useValor
export const usePresentes = presentes.useValor

export function marcarPresente(claseId: string, numero: number, fecha: string, asistio: boolean): void {
  presentes.cambiar((lista) => {
    const otros = lista.filter((i) => !(i.claseId === claseId && i.numero === numero && i.fecha === fecha))
    return asistio ? [...otros, { claseId, numero, fecha }] : otros
  })
}

export function agregarClase(clase: Omit<Clase, 'id'>): void {
  clases.cambiar((lista) => [...lista, { ...clase, id: crypto.randomUUID() }])
}

export function quitarClase(id: string): void {
  clases.cambiar((lista) => lista.filter((c) => c.id !== id))
  inscripciones.cambiar((lista) => lista.filter((i) => i.claseId !== id))
}

export function anotar(claseId: string, numero: number, fecha: string): void {
  inscripciones.cambiar((lista) =>
    lista.some((i) => i.claseId === claseId && i.numero === numero && i.fecha === fecha) ? lista : [...lista, { claseId, numero, fecha }],
  )
}

export function desanotar(claseId: string, numero: number, fecha: string): void {
  inscripciones.cambiar((lista) => lista.filter((i) => !(i.claseId === claseId && i.numero === numero && i.fecha === fecha)))
}

export const textoAnotados = (n: number) => (n === 1 ? '1 anotado' : `${n} anotados`)

/** Clases de hoy como filas para los paneles; el domingo no hay. */
export function useClasesDeHoy() {
  const lista = useClases()
  const anotados = useInscripciones()
  if (esDomingo()) return []
  const fecha = fechasDeLaSemana()[diaDeHoy()]

  return delDia(lista, diaDeHoy()).map((c) => ({
    ...c,
    principal: `${c.hora} ${c.nombre} · ${c.profesor}`,
    detalle: textoAnotados(anotados.filter((i) => i.claseId === c.id && i.fecha === fecha).length),
  }))
}
