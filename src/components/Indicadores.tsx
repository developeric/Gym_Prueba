export interface Indicador {
  nombre: string
  valor: string
  detalle: string
  alerta?: boolean
}

function Indicadores({ datos }: { datos: Indicador[] }) {
  return (
    <dl className="entrada grid grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-5">
      {datos.map((d) => (
        <div key={d.nombre} className="rounded-2xl bg-superficie px-6 py-5">
          <dt className="text-gris">{d.nombre}</dt>
          <dd className={`text-4xl font-extrabold ${d.alerta ? 'text-alerta' : ''}`}>{d.valor}</dd>
          <dd className="text-sm text-gris">{d.detalle}</dd>
        </div>
      ))}
    </dl>
  )
}

export default Indicadores
