import { fechaCorta } from '../../lib/fechas'
import { pesos } from '../../lib/formato'
import { hoy } from '../../lib/fechas'
import { idsAnulables, useTodosLosPagos, type Pago } from './pagos'

interface Props {
  numero: number
  esDueno?: boolean
  /** Sin esto el historial es solo de lectura. */
  alAnular?: (pago: Pago) => void
}

function HistorialPagos({ numero, esDueno, alAnular }: Props) {
  const todos = useTodosLosPagos()
  const anulables = idsAnulables(todos)
  const pagos = todos
    // Sin poder anular (la vista del socio), los anulados no se muestran.
    .filter((p) => p.numero === numero && (alAnular || !p.anulado))
    .sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`))

  if (pagos.length === 0) return <p className="py-3 text-gris">Todavía no hay pagos registrados.</p>

  return (
    <ul className="divide-y divide-linea">
      {pagos.map((p) => (
        <li key={p.id} className="flex items-center justify-between gap-4 py-3">
          <span>
            <span className={`block font-bold ${p.anulado ? 'text-gris line-through' : ''}`}>{fechaCorta(p.fecha)}</span>
            <span className="text-sm text-gris">
              {p.hora} · {p.medio}
              {p.anulado && ` · Anulado por ${p.anulado.nombre}`}
            </span>
          </span>
          {alAnular && anulables.has(p.id) && (esDueno || p.fecha === hoy()) && (
            <button type="button" onClick={() => alAnular(p)} className="ml-auto min-h-11 cursor-pointer px-3 text-sm text-gris hover:text-alerta">
              Anular
            </button>
          )}
          <span className={`font-bold ${p.anulado ? 'text-gris line-through' : ''}`}>{pesos(p.monto)}</span>
        </li>
      ))}
    </ul>
  )
}

export default HistorialPagos
