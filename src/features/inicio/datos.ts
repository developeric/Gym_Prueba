import type { Indicador } from '../../components/Indicadores'
import type { Fila } from '../../components/Lista'
import { pesos } from '../../lib/formato'
import { asistencia, clasesDeHoy, filasDeVencimientos } from '../panel/datos'
import type { Rol } from '../navegacion/menu'
import { resumen } from '../socios/cuotas'
import type { Socio } from '../socios/tipos'

export interface Inicio {
  indicadores: Indicador[]
  listas: { titulo: string; filas: Fila[]; vacio: string }[]
}

// La asistencia, las clases y la vista del socio son datos de ejemplo.
export function inicioDe(rol: Exclude<Rol, 'dueno'>, socios: Socio[]): Inicio {
  if (rol === 'recepcion') {
    const r = resumen(socios)
    return {
      indicadores: [
        { nombre: 'Adentro ahora', valor: String(asistencia.adentro), detalle: `${asistencia.ingresos} ingresos hoy` },
        { nombre: 'Cobrado hoy', valor: pesos(r.pagosDeHoy), detalle: `${r.cobrosDeHoy} cobros` },
        { nombre: 'Cuotas vencidas', valor: String(r.vencidos), detalle: 'Para avisar al ingresar', alerta: true },
      ],
      listas: [
        { titulo: 'Vencimientos', filas: filasDeVencimientos(r.urgentes), vacio: 'No hay cuotas por vencer.' },
        { titulo: 'Clases de hoy', filas: clasesDeHoy, vacio: 'Hoy no hay clases.' },
      ],
    }
  }
  if (rol === 'profesor') {
    return {
      indicadores: [
        { nombre: 'Próxima clase', valor: '15:00', detalle: 'Funcional' },
        { nombre: 'Inscriptos', valor: '14', detalle: 'de 16 lugares' },
      ],
      listas: [{ titulo: 'Mis clases de hoy', filas: clasesDeHoy.slice(0, 1), vacio: 'Hoy no tienes clases.' }],
    }
  }
  return {
    indicadores: [
      { nombre: 'Mi cuota', valor: 'Al día', detalle: 'Vence el 12 de enero' },
      { nombre: 'Asistencias del mes', valor: '11', detalle: 'La última, el viernes' },
    ],
    listas: [{ titulo: 'Clases disponibles hoy', filas: clasesDeHoy, vacio: 'Hoy no hay clases.' }],
  }
}
