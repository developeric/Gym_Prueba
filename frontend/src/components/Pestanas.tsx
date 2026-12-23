interface Props {
  nombre: string
  opciones: readonly string[]
  activa: number
  alCambiar: (indice: number) => void
  /** Todas en una sola fila, del mismo ancho. */
  enFila?: boolean
}

function Pestanas({ nombre, opciones, activa, alCambiar, enFila = false }: Props) {
  return (
    <div role="group" aria-label={nombre} className={enFila ? 'grid w-full max-w-md grid-flow-col auto-cols-fr gap-1.5' : 'flex max-w-full flex-wrap gap-2'}>
      {opciones.map((o, i) => (
        <button
          key={o}
          type="button"
          aria-pressed={i === activa}
          onClick={() => alCambiar(i)}
          className={`cursor-pointer whitespace-nowrap rounded-xl border border-linea bg-superficie py-2.5 text-sm font-bold aria-pressed:border-rojo aria-pressed:bg-rojo aria-pressed:text-white ${enFila ? 'px-1' : 'px-3 max-sm:grow sm:px-4'}`}
        >
          {o}
        </button>
      ))}
    </div>
  )
}

export default Pestanas
