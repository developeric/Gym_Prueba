import { crearAlmacenRemoto, todasLasFilas } from '../../lib/almacenRemoto'
import { aTexto, hoy } from '../../lib/fechas'
import { supabase } from '../../lib/supabase'
import type { Aviso } from './aviso'

export interface Ingreso {
  numero: number
  /** Día del gimnasio, AAAA-MM-DD. */
  fecha: string
  /** Momento del ingreso en milisegundos. */
  momento: number
}

const almacen = crearAlmacenRemoto<Ingreso>()

/** Del más reciente al más antiguo. */
let ultimos: Ingreso[] = []

export function cargarIngresos(): Promise<void> {
  return almacen.cargar(async () => {
    const filas = await todasLasFilas<{ socio_numero: number; fecha: string; momento: string }>((desde, hasta) =>
      supabase.from('ingresos').select('socio_numero, fecha, momento').order('momento', { ascending: false }).order('socio_numero').range(desde, hasta),
    )
    ultimos = filas.map((f) => ({ numero: f.socio_numero, fecha: f.fecha, momento: Date.parse(f.momento) }))
    return ultimos
  })
}

export function vaciarIngresos(): void {
  ultimos = []
  almacen.vaciar()
}

/** Si falla, quedan los que había. */
export const refrescarIngresos = () => cargarIngresos().catch(() => {})

/** Lunes de la semana actual. */
function inicioDeSemana(): string {
  const fecha = new Date()
  fecha.setDate(fecha.getDate() - ((fecha.getDay() + 6) % 7))
  return aTexto(fecha)
}

/** Días distintos de esta semana, antes de hoy, en los que ingresó el socio. */
export function diasPreviosDeLaSemana(numero: number): number {
  const lunes = inicioDeSemana()
  return ultimos.filter((i) => i.numero === numero && i.fecha >= lunes && i.fecha < hoy()).length
}

export interface Resultado {
  /** Primer nombre. */
  nombre: string
  /** false si ya había ingresado hoy. */
  nuevo: boolean
  /** false si el autoservicio no lo anotó por deber. */
  registrado?: boolean
  aviso: Aviso
}

type Respuesta = { resultado: Resultado | null } | { error: string }

async function llamar(funcion: string, datos: Record<string, unknown>): Promise<Respuesta> {
  const { data, error } = await supabase.rpc(funcion, datos)
  if (error) return { error: 'No se pudo registrar. Revisa internet y vuelve a probar.' }
  await refrescarIngresos()
  return { resultado: data as Resultado | null }
}

/** Desde recepción. */
export const registrarIngreso = (numero: number) => llamar('registrar_ingreso', { p_numero: numero })

/** Desde el autoservicio: el resultado es null si nadie tiene ese DNI. */
export const registrarIngresoPorDni = (dni: string) => llamar('registrar_ingreso_por_dni', { p_dni: dni })

export const useIngresos = almacen.useValor

export function useIngresosDeHoy(): Ingreso[] {
  return useIngresos().filter((i) => i.fecha === hoy())
}
