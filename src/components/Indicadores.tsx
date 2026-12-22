export interface Indicador {
  nombre: string
  valor: string
  detalle: string
  alerta?: boolean
  /** En el celular se muestra en grande, arriba del resto. */
  destacado?: boolean
}

/** En el celular van de a dos; con `cuadradas`, todas del mismo alto que ancho. */
function Indicadores({ datos, cuadradas = false }: { datos: Indicador[]; cuadradas?: boolean }) {
  const grande = datos.find((d) => d.destacado)
  const resto = datos.filter((d) => d !== grande)
  const tarjeta = (d: Indicador, clase: string, valor: string) => (
    <div key={d.nombre} className={`min-w-0 rounded-2xl bg-superficie px-4 py-4 sm:px-6 sm:py-5 ${clase}`}>
      <dt className="text-gris max-sm:text-sm">{d.nombre}</dt>
      <dd className={`${valor} font-extrabold ${d.alerta ? 'text-alerta' : ''}`}>{d.valor}</dd>
      <dd className="text-xs text-gris sm:text-sm">{d.detalle}</dd>
    </div>
  )
  const forma = cuadradas ? 'max-sm:flex max-sm:aspect-square max-sm:flex-col max-sm:justify-center' : ''

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {grande && <dl className="sm:hidden">{tarjeta(grande, 'py-6', 'text-4xl')}</dl>}
      <dl
        // Las cuadradas se achican en pantallas bajas para verse todas juntas.
        className={`entrada grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] sm:gap-5 ${cuadradas ? 'max-sm:mx-auto max-sm:w-full max-sm:max-w-[max(17rem,calc(100dvh-22rem))]' : ''}`}
      >
        {datos.map((d) => {
          // Si sobra una, ocupa la fila entera.
          const sola = resto.length % 2 === 1 && d === resto[resto.length - 1]
          return tarjeta(d, `${forma} ${d === grande ? 'max-sm:hidden' : ''} ${sola ? 'max-sm:col-span-2' : ''}`, cuadradas ? 'text-4xl' : 'text-2xl sm:text-4xl')
        })}
      </dl>
    </div>
  )
}

export default Indicadores
