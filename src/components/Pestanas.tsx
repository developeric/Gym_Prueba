interface Props {
  nombre: string
  opciones: readonly string[]
  activa: number
  alCambiar: (indice: number) => void
}

function Pestanas({ nombre, opciones, activa, alCambiar }: Props) {
  return (
    <div role="group" aria-label={nombre} className="flex flex-wrap gap-2">
      {opciones.map((o, i) => (
        <button
          key={o}
          type="button"
          aria-pressed={i === activa}
          onClick={() => alCambiar(i)}
          className="cursor-pointer rounded-xl border border-linea bg-superficie px-4 py-2.5 text-sm font-bold aria-pressed:border-rojo aria-pressed:bg-rojo aria-pressed:text-white"
        >
          {o}
        </button>
      ))}
    </div>
  )
}

export default Pestanas
