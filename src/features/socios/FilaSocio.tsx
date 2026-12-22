import Avatar from './Avatar'
import { estadoDe } from './cuotas'
import type { Socio } from './tipos'

interface Props {
  socio: Socio
  /** Con la ficha abierta la lista se achica. */
  compacta: boolean
  elegido: boolean
  alElegir: () => void
}

function FilaSocio({ socio, compacta, elegido, alElegir }: Props) {
  const estado = socio.baja ? 'Inactivo' : estadoDe(socio)
  const colorEstado = estado === 'Vencida' ? 'font-bold text-alerta' : 'text-gris'

  return (
    <li style={{ viewTransitionName: `socio-${socio.numero}` }}>
      <button
        type="button"
        aria-expanded={elegido}
        onClick={alElegir}
        className={`flex w-full cursor-pointer items-center rounded-2xl border border-transparent bg-superficie text-left hover:border-linea aria-expanded:border-rojo ${compacta ? 'gap-3 p-2.5' : 'h-28 gap-5 px-6'}`}
      >
        <Avatar nombre={socio.nombre} tamano={compacta ? 'chico' : 'mediano'} />
        <span className="min-w-0 flex-1">
          <span className={`block truncate font-bold ${compacta ? '' : 'text-xl'}`}>{socio.nombre}</span>
          <span className={`text-sm ${compacta ? colorEstado : 'text-gris'}`}>
            {compacta ? estado : `N.º ${String(socio.numero).padStart(4, '0')} · ${socio.plan}`}
          </span>
        </span>
        {!compacta && <span className={`shrink-0 ${colorEstado}`}>{estado}</span>}
      </button>
    </li>
  )
}

export default FilaSocio
