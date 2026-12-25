import { aTexto } from '../../lib/fechas'
import { dias } from '../../lib/semana'
import type { Linea } from '../caja/almacen'

export interface Visita {
  /** AAAA-MM-DD */
  fecha: string
  hora: number
}

const corto = new Intl.DateTimeFormat('es-AR', { month: 'short' })
const largo = new Intl.DateTimeFormat('es-AR', { month: 'long' })

/** El mes en curso y los cinco anteriores, del más viejo al más reciente. */
export function ultimosMeses() {
  const ahora = new Date()
  return [5, 4, 3, 2, 1, 0].map((atras) => {
    const primero = new Date(ahora.getFullYear(), ahora.getMonth() - atras, 1)
    const nombre = largo.format(primero)
    return {
      clave: aTexto(primero).slice(0, 7),
      corto: corto.format(primero).replace('.', ''),
      largo: nombre.charAt(0).toUpperCase() + nombre.slice(1),
    }
  })
}

export function totales(lineas: Linea[]) {
  const total = (tipo: Linea['tipo']) => lineas.filter((l) => l.tipo === tipo).reduce((suma, l) => suma + l.monto, 0)
  return { ingresos: total('ingreso'), egresos: total('egreso') }
}

/** Semanas de lunes a domingo, recortadas al mes, como números de día. */
export function semanasDe(clave: string): { desde: number; hasta: number }[] {
  const [anio, mes] = clave.split('-').map(Number)
  const ultimo = new Date(anio, mes, 0).getDate()
  const semanas: { desde: number; hasta: number }[] = []
  for (let desde = 1; desde <= ultimo; ) {
    const hastaDomingo = (7 - new Date(anio, mes - 1, desde).getDay()) % 7
    const hasta = Math.min(ultimo, desde + hastaDomingo)
    semanas.push({ desde, hasta })
    desde = hasta + 1
  }
  return semanas
}

/** Ingresos y egresos de cada día del tramo; los domingos solo si tuvieron movimientos. */
export function porFecha(lineas: Linea[], clave: string, desde: number, hasta: number) {
  const [anio, mes] = clave.split('-').map(Number)
  return Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i).flatMap((numero) => {
    const fecha = `${clave}-${String(numero).padStart(2, '0')}`
    const delDia = lineas.filter((l) => l.fecha === fecha)
    const domingo = new Date(anio, mes - 1, numero).getDay() === 0
    return domingo && delDia.length === 0 ? [] : [{ etiqueta: String(numero), ...totales(delDia) }]
  })
}

export function asistencia(visitas: Visita[]) {
  const horas = [...new Set(visitas.map((v) => v.hora))].sort((a, b) => a - b)
  const diaDe = (fecha: string) => new Date(`${fecha}T12:00`).getDay()

  return {
    porDia: dias.map((d, i) => ({ etiqueta: d.slice(0, 3), valor: visitas.filter((v) => diaDe(v.fecha) === i + 1).length })),
    porHora: horas.map((h) => ({ etiqueta: `${h}`, valor: visitas.filter((v) => v.hora === h).length })),
  }
}
