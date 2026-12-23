import { useState } from 'react'
import Panel from '../../components/Panel'
import Equipos from './Equipos'
import { zonas } from './plano'

/** Plano 2D con la lista de zonas: al elegir una, en el dibujo o en la lista, se resalta. */
function PlanoGimnasio() {
  const [elegida, setElegida] = useState(0)

  return (
    <Panel titulo="Plano del gimnasio">
      <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <svg viewBox="0 0 640 345" role="img" aria-label={`Plano del gimnasio. Resaltada: ${zonas[elegida].nombre}`} className="w-full">
          <rect x={20} y={20} width={600} height={290} rx={12} className="fill-none stroke-linea" strokeWidth="4" />
          {zonas.map((z, i) => (
            <rect
              key={z.nombre}
              x={z.x + 4}
              y={z.y + 4}
              width={z.ancho - 8}
              height={z.alto - 8}
              rx={8}
              strokeWidth="2"
              onClick={() => setElegida(i)}
              className={`cursor-pointer transition-colors ${i === elegida ? 'fill-rojo/10 stroke-rojo' : 'fill-fondo stroke-transparent'}`}
            />
          ))}
          <Equipos />
          {zonas.map((z, i) => (
            <g key={z.nombre} aria-hidden="true" className="pointer-events-none">
              <circle cx={z.x + z.ancho - 24} cy={z.y + z.alto - 24} r={17} className={i === elegida ? 'fill-rojo' : 'fill-tinta'} />
              <text x={z.x + z.ancho - 24} y={z.y + z.alto - 18} textAnchor="middle" className={`text-[17px] font-bold ${i === elegida ? 'fill-white' : 'fill-superficie'}`}>
                {i + 1}
              </text>
            </g>
          ))}
          <rect x={420} y={307} width={60} height={7} className="fill-rojo" />
          <text x={450} y={335} textAnchor="middle" className="fill-gris text-[15px]">
            Entrada
          </text>
        </svg>

        <ul className="divide-y divide-linea">
          {zonas.map((z, i) => (
            <li key={z.nombre}>
              <button
                type="button"
                aria-pressed={i === elegida}
                onClick={() => setElegida(i)}
                className="flex w-full cursor-pointer justify-between gap-3 py-2.5 text-left aria-pressed:font-bold aria-pressed:text-rojo"
              >
                <span>
                  {i + 1}. {z.nombre}
                </span>
                <span className="text-right text-sm text-gris">{z.detalle}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}

export default PlanoGimnasio
