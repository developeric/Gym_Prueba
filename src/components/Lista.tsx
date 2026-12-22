export interface Fila {
  id: string
  principal: string
  detalle: string
  alerta?: boolean
}

function Lista({ filas, vacio }: { filas: Fila[]; vacio: string }) {
  if (filas.length === 0) return <p className="py-3 text-gris">{vacio}</p>

  return (
    <ul className="entrada-filas divide-y divide-linea">
      {filas.map((f) => (
        <li key={f.id} className="flex justify-between gap-4 py-3">
          <span className="min-w-0 truncate font-medium">{f.principal}</span>
          <span className={`shrink-0 ${f.alerta ? 'font-bold text-alerta' : 'text-gris'}`}>{f.detalle}</span>
        </li>
      ))}
    </ul>
  )
}

export default Lista
