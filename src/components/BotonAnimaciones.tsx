import { useAnimaciones } from '../lib/animaciones'

function BotonAnimaciones() {
  const { activas, alternar } = useAnimaciones()

  return (
    <button
      type="button"
      role="switch"
      aria-checked={activas}
      onClick={alternar}
      className="group flex cursor-pointer items-center gap-2 rounded-xl border border-linea bg-superficie px-4 py-2 sm:py-2.5 text-sm font-medium text-gris hover:text-tinta"
    >
      Animaciones
      <span className="flex h-4 w-7 rounded-full bg-gris p-0.5 transition-colors group-aria-checked:bg-rojo" aria-hidden="true">
        <span className="size-3 rounded-full bg-white transition-[translate] group-aria-checked:translate-x-3" />
      </span>
    </button>
  )
}

export default BotonAnimaciones
