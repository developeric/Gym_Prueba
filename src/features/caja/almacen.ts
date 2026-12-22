import { crearAlmacen } from '../../lib/almacenLocal'
import { useTodosLosSocios } from '../socios/almacen'
import { usePagos } from '../socios/pagos'
import { medios, movimientosDeEjemplo, type Cierre, type Medio, type Movimiento, type Tipo } from './datos'

const esObjeto = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null

const esMovimiento = (x: unknown) =>
  esObjeto(x) &&
  (x.tipo === 'ingreso' || x.tipo === 'egreso') &&
  medios.some((m) => m === x.medio) &&
  typeof x.monto === 'number' &&
  ['id', 'concepto', 'categoria', 'fecha', 'hora'].every((c) => typeof x[c] === 'string')

const esCierre = (x: unknown) =>
  esObjeto(x) && typeof x.fecha === 'string' && ['cambioInicial', 'contado', 'esperado'].every((c) => typeof x[c] === 'number')

const movimientos = crearAlmacen(
  'movimientos',
  (d: unknown): d is Movimiento[] => Array.isArray(d) && d.every(esMovimiento),
  movimientosDeEjemplo,
)
const cierres = crearAlmacen('cierres', (d: unknown): d is Cierre[] => Array.isArray(d) && d.every(esCierre), () => [])

export const useCierres = cierres.useValor

export function agregarMovimiento(movimiento: Omit<Movimiento, 'id'>): void {
  movimientos.cambiar((lista) => [...lista, { ...movimiento, id: crypto.randomUUID() }])
}

export function quitarMovimiento(id: string): void {
  movimientos.cambiar((lista) => lista.filter((m) => m.id !== id))
}

/** Un cierre por día: volver a cerrar reemplaza el anterior. */
export function guardarCierre(cierre: Cierre): void {
  cierres.cambiar((lista) => [cierre, ...lista.filter((c) => c.fecha !== cierre.fecha)].sort((a, b) => b.fecha.localeCompare(a.fecha)))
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
  /** Cargado a mano, se puede quitar. */
  manual: boolean
}

/** Cobros de cuotas y movimientos cargados a mano, del más reciente al más antiguo. */
export function useLineas(): Linea[] {
  const socios = useTodosLosSocios()
  const cobros: Linea[] = usePagos().map((p, i) => {
    const socio = socios.find((s) => s.numero === p.numero)
    return {
      id: `pago-${p.numero}-${p.fecha}-${i}`,
      tipo: 'ingreso',
      concepto: `Cuota · ${socio?.nombre ?? `Cliente N.º ${p.numero}`}`,
      categoria: 'Cuotas y pases',
      monto: p.monto,
      medio: p.medio,
      fecha: p.fecha,
      hora: p.hora,
      manual: false,
    }
  })
  const manuales = movimientos.useValor().map((m) => ({ ...m, manual: true }))
  return [...cobros, ...manuales].sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`))
}

export const neto = (lineas: Linea[]) => lineas.reduce((suma, l) => suma + (l.tipo === 'ingreso' ? l.monto : -l.monto), 0)
