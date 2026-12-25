import { crearAlmacenRemoto, todasLasFilas } from '../../lib/almacenRemoto'
import { hoy } from '../../lib/fechas'
import { falloAlGuardar } from '../../lib/guardado'
import { diaDeHoy, esDomingo, fechasDeLaSemana } from '../../lib/semana'
import { supabase } from '../../lib/supabase'
import type { Clase, Inscripcion } from './datos'

const clases = crearAlmacenRemoto<Clase>()
const inscripciones = crearAlmacenRemoto<Inscripcion>()
const presentes = crearAlmacenRemoto<Inscripcion>()

function cargarLista(): Promise<void> {
  return clases.cargar(async () => {
    const filas = await todasLasFilas<{ id: string; nombre: string; profesor: string; dia: number; hora: string; baja: string | null }>((desde, hasta) =>
      supabase.from('clases').select('*').order('id').range(desde, hasta),
    )
    return filas.map((f) => ({ id: f.id, nombre: f.nombre, profesor: f.profesor, dia: f.dia, hora: f.hora.slice(0, 5), baja: f.baja ?? undefined }))
  })
}

function cargarAsistencias(tabla: 'inscripciones' | 'presentes'): Promise<void> {
  return (tabla === 'presentes' ? presentes : inscripciones).cargar(async () => {
    const filas = await todasLasFilas<{ clase_id: string; socio_numero: number; fecha: string }>((desde, hasta) =>
      supabase.from(tabla).select('clase_id, socio_numero, fecha').order('fecha').order('clase_id').order('socio_numero').range(desde, hasta),
    )
    return filas.map((f) => ({ claseId: f.clase_id, numero: f.socio_numero, fecha: f.fecha }))
  })
}

export const cargarClases = () => Promise.all([cargarLista(), cargarAsistencias('inscripciones'), cargarAsistencias('presentes')])

export function vaciarClases(): void {
  clases.vaciar()
  inscripciones.vaciar()
  presentes.vaciar()
}

export const delDia = (lista: Clase[], dia: number) => lista.filter((c) => c.dia === dia).sort((a, b) => a.hora.localeCompare(b.hora))

/** Con las dadas de baja, para el historial. */
export const useTodasLasClases = clases.useValor
export const useClases = () => useTodasLasClases().filter((c) => !c.baja)
export const useInscripciones = inscripciones.useValor
export const usePresentes = presentes.useValor

// Las que escriben devuelven el mensaje de error, o null si se guardó.

const falloDeClase = (error: { code?: string }) => (error.code === '23505' ? 'Ya hay una clase igual ese día y a esa hora.' : falloAlGuardar(error))

const releer = (carga: Promise<unknown>) => carga.then(() => null).catch(() => null)

export type DatosDeClase = Omit<Clase, 'id' | 'baja'>

/** `profesorId` va cuando la clase la crea el propio profesor con su cuenta. */
export async function agregarClase(clase: DatosDeClase, profesorId?: string): Promise<string | null> {
  const { error } = await supabase.from('clases').insert({ ...clase, profesor_id: profesorId })
  return error ? falloDeClase(error) : releer(cargarLista())
}

async function actualizarClase(id: string, cambios: Partial<DatosDeClase> & { baja?: string }): Promise<string | null> {
  const { error } = await supabase.from('clases').update(cambios).eq('id', id).select('id').single()
  // Cambiar de día o dar de baja borra anotados futuros.
  return error ? falloDeClase(error) : releer(cargarClases())
}

export const editarClase = (id: string, datos: DatosDeClase) => actualizarClase(id, datos)
export const darDeBajaClase = (id: string) => actualizarClase(id, { baja: hoy() })

const esLaMisma = (a: Inscripcion, b: Inscripcion) => a.claseId === b.claseId && a.numero === b.numero && a.fecha === b.fecha

async function marcar(tabla: 'inscripciones' | 'presentes', cual: Inscripcion, poner: boolean): Promise<string | null> {
  const fila = { clase_id: cual.claseId, socio_numero: cual.numero, fecha: cual.fecha }
  const almacen = tabla === 'presentes' ? presentes : inscripciones
  almacen.cambiar((lista) => {
    const otros = lista.filter((i) => !esLaMisma(i, cual))
    return poner ? [...otros, cual] : otros
  })
  const { error } = poner ? await supabase.from(tabla).insert(fila) : await supabase.from(tabla).delete().match(fila)
  await releer(cargarAsistencias(tabla))
  // 23505: otra pantalla ya lo había marcado.
  return error && error.code !== '23505' ? falloAlGuardar(error) : null
}

export const anotar = (claseId: string, numero: number, fecha: string) => marcar('inscripciones', { claseId, numero, fecha }, true)
export const desanotar = (claseId: string, numero: number, fecha: string) => marcar('inscripciones', { claseId, numero, fecha }, false)
export const marcarPresente = (claseId: string, numero: number, fecha: string, asistio: boolean) => marcar('presentes', { claseId, numero, fecha }, asistio)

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
