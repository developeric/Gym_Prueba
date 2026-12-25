import { crearAlmacenRemoto, todasLasFilas } from '../../lib/almacenRemoto'
import { hoy } from '../../lib/fechas'
import { falloAlGuardar } from '../../lib/guardado'
import { supabase } from '../../lib/supabase'
import { useTodosLosSocios } from '../socios/almacen'
import { idsAnulables, useTodosLosPagos } from '../socios/pagos'
import type { Cierre, Medio, Movimiento, Tipo } from './datos'

interface FilaMovimiento {
  id: string
  tipo: Tipo
  concepto: string
  categoria: string
  monto: number
  medio: Medio
  fecha: string
  hora: string
  /** Faltan hasta aplicar la migración de anulaciones. */
  anulado_en?: string | null
  anulado_nombre?: string | null
}

const movimientos = crearAlmacenRemoto<Movimiento>()
const cierres = crearAlmacenRemoto<Cierre>()

function cargarMovimientos(): Promise<void> {
  return movimientos.cargar(async () => {
    const filas = await todasLasFilas<FilaMovimiento>((desde, hasta) => supabase.from('movimientos').select('*').order('fecha').order('id').range(desde, hasta))
    return filas.map((f) => ({
      id: f.id,
      tipo: f.tipo,
      concepto: f.concepto,
      categoria: f.categoria,
      monto: f.monto,
      medio: f.medio,
      fecha: f.fecha,
      hora: f.hora.slice(0, 5),
      anulado: f.anulado_en ? { nombre: f.anulado_nombre ?? '', momento: Date.parse(f.anulado_en) } : undefined,
    }))
  })
}

/** Del más reciente al más antiguo. */
function cargarCierres(): Promise<void> {
  return cierres.cargar(async () => {
    const filas = await todasLasFilas<{ fecha: string; cambio_inicial: number; contado: number; esperado: number }>((desde, hasta) =>
      supabase.from('cierres').select('fecha, cambio_inicial, contado, esperado').order('fecha', { ascending: false }).range(desde, hasta),
    )
    return filas.map((f) => ({ fecha: f.fecha, cambioInicial: f.cambio_inicial, contado: f.contado, esperado: f.esperado }))
  })
}

export const cargarCaja = () => Promise.all([cargarMovimientos(), cargarCierres()])

export function vaciarCaja(): void {
  movimientos.vaciar()
  cierres.vaciar()
}

export const useCierres = cierres.useValor

/** Devuelven el mensaje de error, o null si se guardó. La fecha y la hora las pone la base. */
export async function agregarMovimiento({ tipo, concepto, categoria, monto, medio }: Omit<Movimiento, 'id' | 'fecha' | 'hora' | 'anulado'>): Promise<string | null> {
  const { error } = await supabase.from('movimientos').insert({ tipo, concepto, categoria, monto, medio })
  if (error) return falloAlGuardar(error)
  await cargarMovimientos().catch(() => {})
  return null
}

export async function anularMovimiento(id: string): Promise<string | null> {
  const { error } = await supabase.rpc('anular_movimiento', { p_id: id })
  if (error) return falloAlGuardar(error)
  await cargarMovimientos().catch(() => {})
  return null
}

/** Un cierre por día: volver a cerrar reemplaza el de hoy. */
export async function guardarCierre({ cambioInicial, contado, esperado }: Omit<Cierre, 'fecha'>): Promise<string | null> {
  const fila = { cambio_inicial: cambioInicial, contado, esperado }
  let { error } = await supabase.from('cierres').insert(fila)
  // 23505: hoy ya estaba cerrada.
  if (error?.code === '23505') ({ error } = await supabase.from('cierres').update(fila).eq('fecha', hoy()).select('fecha').single())
  if (error) return falloAlGuardar(error)
  await cargarCierres().catch(() => {})
  return null
}

export interface Linea {
  id: string
  tipo: Tipo
  concepto: string
  categoria: string
  monto: number
  medio: Medio
  fecha: string
  hora: string
  /** Cargado a mano; si no, es un cobro de cuota. */
  manual: boolean
  /** Los cobros, solo el último de cada socio. */
  anulable: boolean
  anulado?: Movimiento['anulado']
}

/** Cobros de cuotas y movimientos cargados a mano, anulados incluidos, del más reciente al más antiguo. */
export function useTodasLasLineas(): Linea[] {
  const socios = useTodosLosSocios()
  const pagos = useTodosLosPagos()
  const anulables = idsAnulables(pagos)
  const cobros: Linea[] = pagos.map((p) => {
    const socio = socios.find((s) => s.numero === p.numero)
    return {
      id: p.id,
      tipo: 'ingreso',
      concepto: `Cuota · ${socio?.nombre ?? `Cliente N.º ${p.numero}`}`,
      categoria: 'Cuotas y pases',
      monto: p.monto,
      medio: p.medio,
      fecha: p.fecha,
      hora: p.hora,
      manual: false,
      anulable: anulables.has(p.id),
      anulado: p.anulado,
    }
  })
  const manuales = movimientos.useValor().map((m) => ({ ...m, manual: true, anulable: !m.anulado }))
  return [...cobros, ...manuales].sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`))
}

/** Las que cuentan: sin las anuladas. */
export function useLineas(): Linea[] {
  return useTodasLasLineas().filter((l) => !l.anulado)
}

export const neto = (lineas: Linea[]) => lineas.filter((l) => !l.anulado).reduce((suma, l) => suma + (l.tipo === 'ingreso' ? l.monto : -l.monto), 0)
