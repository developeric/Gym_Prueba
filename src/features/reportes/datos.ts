// Historial de ejemplo, hasta que Supabase guarde el real. Siempre genera lo mismo.
import { aTexto, hoy } from '../../lib/fechas'
import type { Linea } from '../caja/almacen'
import { medios, type Medio } from '../caja/datos'
import { precios } from '../socios/cuotas'
import { planes } from '../socios/tipos'

export interface Visita {
  /** AAAA-MM-DD */
  fecha: string
  hora: number
}

/** Ingresos en un día típico: lunes a sábado. */
const porDia = [48, 52, 41, 45, 38, 19]

/** Peso de cada hora de llegada. */
const porHora: [number, number][] = [
  [7, 14], [8, 22], [9, 19], [10, 18], [11, 9], [12, 7], [13, 6], [14, 9], [15, 16], [16, 18], [17, 26], [18, 38], [19, 33], [20, 24], [21, 11],
]

/** Clientes por plan al cierre de los cinco meses anteriores: Diario, 3 días, 6 días. */
export const planesAnteriores = [
  [3, 7, 22],
  [4, 8, 23],
  [2, 8, 25],
  [3, 9, 27],
  [4, 9, 29],
]

/** Número entre 0 y 1 que depende solo de la semilla. */
export function azar(semilla: number): number {
  const x = Math.sin(semilla) * 10_000
  return x - Math.floor(x)
}

function elegirHora(semilla: number, sabado: boolean): number {
  // Los sábados se abre solo a la tarde.
  const horas = porHora.filter(([h]) => !sabado || h >= 12)
  let resto = azar(semilla) * horas.reduce((suma, [, peso]) => suma + peso, 0)
  return (horas.find(([, peso]) => (resto -= peso) < 0) ?? horas[0])[0]
}

const horaTexto = (hora: number, semilla: number) => `${String(hora).padStart(2, '0')}:${String(Math.floor(azar(semilla) * 60)).padStart(2, '0')}`

function generar() {
  const lineas: Linea[] = []
  const visitas: Visita[] = []
  const ahora = new Date()

  for (let atras = 5; atras >= 0; atras--) {
    const anio = ahora.getFullYear()
    const mes = ahora.getMonth() - atras
    let primerDia = true

    for (let numero = 1; numero <= new Date(anio, mes + 1, 0).getDate(); numero++) {
      const dia = new Date(anio, mes, numero)
      const fecha = aTexto(dia)
      if (fecha >= hoy()) break
      if (dia.getDay() === 0) continue
      const sabado = dia.getDay() === 6
      const semilla = dia.getFullYear() * 400 + dia.getMonth() * 32 + numero

      const cantidad = Math.round(porDia[dia.getDay() - 1] * (0.85 + azar(semilla) * 0.3))
      for (let i = 0; i < cantidad; i++) visitas.push({ fecha, hora: elegirHora(semilla + i * 0.37, sabado) })

      // La caja del mes en curso ya sale de los registros.
      if (atras === 0) continue

      const agregar = (tipo: Linea['tipo'], concepto: string, categoria: string, monto: number, medio: Medio, paso: number) => {
        const s = semilla + paso * 1.73
        lineas.push({ id: `h-${fecha}-${paso}`, tipo, concepto, categoria, monto, medio, fecha, hora: horaTexto(elegirHora(s, sabado), s + 0.5), manual: false })
      }
      const medio = (paso: number) => medios[Math.floor(azar(semilla + paso * 3.1) * medios.length)]

      if (primerDia) {
        agregar('egreso', 'Alquiler del local', 'Alquiler', 450_000, 'Transferencia', 90)
        agregar('egreso', 'Sueldos', 'Sueldos', 600_000, 'Transferencia', 91)
        primerDia = false
      }
      const cobros = sabado ? 1 : 1 + Math.floor(azar(semilla + 7) * 3)
      for (let i = 0; i < cobros; i++) {
        const sorteo = azar(semilla + i * 11.3)
        const plan = planes[sorteo < 0.2 ? 0 : sorteo < 0.45 ? 1 : 2]
        agregar('ingreso', `Cuota · plan ${plan}`, 'Cuotas y pases', precios[plan], medio(i), i)
      }
      agregar('ingreso', 'Venta de bebidas', 'Bebidas', 500 * (4 + Math.floor(azar(semilla + 13) * 12)), 'Efectivo', 40)
      if (dia.getDay() === 3) agregar('egreso', 'Limpieza y mantenimiento', 'Limpieza', 1000 * (15 + Math.floor(azar(semilla + 17) * 30)), medio(50), 50)
    }
  }
  return { lineas, visitas }
}

export const historial = generar()
