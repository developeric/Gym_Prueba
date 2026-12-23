/** Mancuerna que sube y baja mientras algo llega. Se queda quieta con las animaciones apagadas. */
function Cargando({ texto = 'Cargando…', className = '' }: { texto?: string; className?: string }) {
  return (
    <div role="status" className={`grid place-items-center content-center gap-3 text-gris ${className}`}>
      <svg viewBox="0 0 80 40" className="levantar w-24" aria-hidden="true">
        <rect x="12" y="17.5" width="56" height="5" rx="2.5" className="fill-gris" />
        <rect x="6" y="11" width="8" height="18" rx="3" className="fill-tinta" />
        <rect x="14" y="4" width="10" height="32" rx="4" className="fill-rojo" />
        <rect x="56" y="4" width="10" height="32" rx="4" className="fill-rojo" />
        <rect x="66" y="11" width="8" height="18" rx="3" className="fill-tinta" />
      </svg>
      <p>{texto}</p>
    </div>
  )
}

export default Cargando
