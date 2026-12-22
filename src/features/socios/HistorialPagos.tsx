import { fechaCorta } from '../../lib/fechas'
import { pesos } from '../../lib/formato'
import { usePagos } from './pagos'

function HistorialPagos({ numero }: { numero: number }) {
  const pagos = usePagos()
    .filter((p) => p.numero === numero)
    .sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`))

  if (pagos.length === 0) return <p className="py-3 text-gris">Todavía no hay pagos registrados.</p>

  return (
    <ul className="divide-y divide-linea">
      {pagos.map((p, i) => (
        <li key={`${p.fecha}-${p.hora}-${i}`} className="flex items-center justify-between gap-4 py-3">
          <span>
            <span className="block font-bold">{fechaCorta(p.fecha)}</span>
            <span className="text-sm text-gris">
              {p.hora} · {p.medio}
            </span>
          </span>
          <span className="font-bold">{pesos(p.monto)}</span>
        </li>
      ))}
    </ul>
  )
}

export default HistorialPagos
