import type { Indicador } from '../../components/Indicadores'
import type { Fila } from '../../components/Lista'
import { pesos } from '../../lib/formato'
import { fechaCorta, hoy } from '../../lib/fechas'
import type { Ingreso } from '../asistencia/almacen'
import { filasDeVencimientos } from '../panel/datos'
import type { Rol } from '../navegacion/menu'
import { mismoNombre } from '../sesion/verComo'
import { estadoDe, resumen, textoVencimiento } from '../socios/cuotas'
import type { Pago } from '../socios/pagos'
import type { Socio } from '../socios/tipos'

export interface Inicio {
  indicadores: Indicador[]
  listas: { titulo: string; filas: Fila[]; vacio: string }[]
}

interface Datos {
  socios: Socio[]
  pagos: Pago[]
  /** Del más reciente al más antiguo. */
  ingresos: Ingreso[]
  clasesDeHoy: (Fila & { hora: string; nombre: string; profesor: string })[]
  /** A quién muestran las vistas de profesor y de socio. */
  profesor?: string
  socio?: Socio
}

export function inicioDe(rol: Exclude<Rol, 'dueno'>, { socios, pagos, ingresos, clasesDeHoy, profesor, socio }: Datos): Inicio {
  if (rol === 'recepcion') {
    const r = resumen(socios, pagos)
    return {
      indicadores: [
        { nombre: 'Ingresos hoy', valor: String(ingresos.filter((i) => i.fecha === hoy()).length), detalle: 'Desde la medianoche' },
        { nombre: 'Cobrado hoy', valor: pesos(r.pagosDeHoy), detalle: r.cobrosDeHoy === 1 ? '1 cobro' : `${r.cobrosDeHoy} cobros` },
        { nombre: 'Cuotas vencidas', valor: String(r.vencidos), detalle: 'Para avisar al ingresar', alerta: true },
      ],
      listas: [
        { titulo: 'Vencimientos', filas: filasDeVencimientos(r.urgentes), vacio: 'No hay cuotas por vencer.' },
        { titulo: 'Clases de hoy', filas: clasesDeHoy, vacio: 'Hoy no hay clases.' },
      ],
    }
  }
  if (rol === 'profesor') {
    const mias = clasesDeHoy.filter((c) => profesor !== undefined && mismoNombre(c.profesor, profesor))
    const ahora = new Date().toTimeString().slice(0, 5)
    const proxima = mias.find((c) => c.hora >= ahora)
    return {
      indicadores: [
        { nombre: 'Próxima clase', valor: proxima?.hora ?? '—', detalle: proxima?.nombre ?? 'No quedan clases hoy' },
        { nombre: 'Mis clases de hoy', valor: String(mias.length), detalle: profesor ?? 'Todavía no hay profesores' },
      ],
      listas: [{ titulo: 'Mis clases de hoy', filas: mias, vacio: 'Hoy no tienes clases.' }],
    }
  }
  const visitas = ingresos.filter((i) => i.numero === socio?.numero)
  const delMes = visitas.filter((i) => i.fecha.startsWith(hoy().slice(0, 7))).length
  return {
    indicadores: [
      { nombre: 'Mi cuota', valor: socio ? estadoDe(socio) : '—', detalle: socio ? textoVencimiento(socio) : 'Todavía no hay clientes' },
      { nombre: 'Asistencias del mes', valor: String(delMes), detalle: visitas[0] ? `La última, el ${fechaCorta(visitas[0].fecha)}` : 'Sin ingresos registrados' },
    ],
    listas: [{ titulo: 'Clases disponibles hoy', filas: clasesDeHoy, vacio: 'Hoy no hay clases.' }],
  }
}
