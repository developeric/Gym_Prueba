import type { Indicador } from '../../components/Indicadores'
import type { Fila } from '../../components/Lista'
import { pesos } from '../../lib/formato'
import { PROFESOR_DEMO, SOCIO_DEMO } from '../clases/datos'
import { filasDeVencimientos } from '../panel/datos'
import type { Rol } from '../navegacion/menu'
import { estadoDe, resumen, textoVencimiento } from '../socios/cuotas'
import type { Pago } from '../socios/pagos'
import type { Socio } from '../socios/tipos'

export interface Inicio {
  indicadores: Indicador[]
  listas: { titulo: string; filas: Fila[]; vacio: string }[]
}

// Las asistencias del socio son un dato de ejemplo.
export function inicioDe(rol: Exclude<Rol, 'dueno'>, socios: Socio[], pagos: Pago[], ingresos: number, clasesDeHoy: (Fila & { hora: string; nombre: string; profesor: string })[]): Inicio {
  if (rol === 'recepcion') {
    const r = resumen(socios, pagos)
    return {
      indicadores: [
        { nombre: 'Ingresos hoy', valor: String(ingresos), detalle: 'Desde la medianoche' },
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
    const mias = clasesDeHoy.filter((c) => c.profesor === PROFESOR_DEMO)
    const ahora = new Date().toTimeString().slice(0, 5)
    const proxima = mias.find((c) => c.hora >= ahora)
    return {
      indicadores: [
        { nombre: 'Próxima clase', valor: proxima?.hora ?? '—', detalle: proxima?.nombre ?? 'No quedan clases hoy' },
        { nombre: 'Mis clases de hoy', valor: String(mias.length), detalle: `Ves la app como ${PROFESOR_DEMO} (ejemplo)` },
      ],
      listas: [{ titulo: 'Mis clases de hoy', filas: mias, vacio: 'Hoy no tienes clases.' }],
    }
  }
  const socio = socios.find((s) => s.numero === SOCIO_DEMO)
  return {
    indicadores: [
      { nombre: 'Mi cuota', valor: socio ? estadoDe(socio) : '—', detalle: socio ? textoVencimiento(socio) : `No hay un cliente N.º ${SOCIO_DEMO}` },
      { nombre: 'Asistencias del mes', valor: '11', detalle: 'La última, el viernes' },
    ],
    listas: [{ titulo: 'Clases disponibles hoy', filas: clasesDeHoy, vacio: 'Hoy no hay clases.' }],
  }
}
