import { useTema } from '../lib/useTema'

const sol = 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19'
const luna = 'M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z'

/** En el encabezado va solo el ícono; en Ajustes, también el nombre. */
function BotonTema({ conTexto = false }: { conTexto?: boolean }) {
  const { tema, alternar } = useTema()
  const oscuro = tema === 'oscuro'

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={oscuro ? 'Modo claro' : 'Modo oscuro'}
      title={oscuro ? 'Modo claro' : 'Modo oscuro'}
      className="flex cursor-pointer items-center justify-center gap-2 self-stretch rounded-xl border border-linea bg-superficie px-3 py-2 text-sm font-medium text-gris transition-colors hover:text-tinta"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={oscuro ? sol : luna} />
      </svg>
      {conTexto && (oscuro ? 'Modo claro' : 'Modo oscuro')}
    </button>
  )
}

export default BotonTema
