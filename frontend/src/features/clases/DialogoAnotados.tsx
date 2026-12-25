import { useState } from 'react'
import Dialogo from '../../components/Dialogo'
import { boton } from '../../components/estilos'
import { useTodosLosSocios } from '../socios/almacen'
import { anotar, desanotar, textoAnotados, useInscripciones } from './almacen'
import BuscadorSocio from './BuscadorSocio'
import type { Clase } from './datos'

interface Props {
  clase: Clase
  fecha: string
  /** Recepción y dueño pueden anotar; el profesor solo consulta. */
  puedeAnotar: boolean
  alCerrar: () => void
}

function DialogoAnotados({ clase, fecha, puedeAnotar, alCerrar }: Props) {
  const socios = useTodosLosSocios()
  const numeros = useInscripciones()
    .filter((i) => i.claseId === clase.id && i.fecha === fecha)
    .map((i) => i.numero)

  const [error, setError] = useState('')
  const guardar = async (cambio: Promise<string | null>) => setError((await cambio) ?? '')

  return (
    <Dialogo titulo={`${clase.nombre} · ${clase.hora}`} alCerrar={alCerrar}>
      {puedeAnotar && <BuscadorSocio excluidos={numeros} alElegir={(n) => void guardar(anotar(clase.id, n, fecha))} />}
      <p role="alert" className="font-bold text-alerta empty:hidden">
        {error}
      </p>
      <p className="mt-3 text-sm text-gris">{textoAnotados(numeros.length)}</p>
      <ul className="max-h-64 divide-y divide-linea overflow-y-auto">
        {numeros.map((n) => (
          <li key={n} className="flex justify-between gap-3 py-2.5">
            <span>{socios.find((s) => s.numero === n)?.nombre ?? `Cliente N.º ${n}`}</span>
            {puedeAnotar && (
              <button type="button" onClick={() => void guardar(desanotar(clase.id, n, fecha))} className="cursor-pointer text-sm text-gris hover:text-alerta">
                Quitar
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-end">
        <button type="button" onClick={alCerrar} className={boton}>
          Listo
        </button>
      </div>
    </Dialogo>
  )
}

export default DialogoAnotados
