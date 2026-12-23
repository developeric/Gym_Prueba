interface Props {
  pagina: number
  total: number
  alCambiar: (pagina: number) => void
}

const estilo =
  'cursor-pointer rounded-xl border border-linea bg-superficie px-3 py-2 sm:px-4 text-sm font-bold disabled:cursor-default disabled:opacity-40 aria-[current=page]:border-rojo aria-[current=page]:bg-rojo aria-[current=page]:text-white'

/** Hasta 7 páginas se ven todas; con más, la primera, la última y las vecinas de la actual (null marca un salto). */
function numeros(pagina: number, total: number): (number | null)[] {
  const todas = Array.from({ length: total }, (_, i) => i + 1)
  if (total <= 7) return todas
  const visibles = todas.filter((n) => n === 1 || n === total || Math.abs(n - pagina) <= 1)
  return visibles.flatMap((n, i) => (i > 0 && n - visibles[i - 1] > 1 ? [null, n] : [n]))
}

function Paginacion({ pagina, total, alCambiar }: Props) {
  if (total <= 1) return null

  return (
    <nav aria-label="Páginas" className="flex flex-wrap items-center justify-center gap-2">
      <button type="button" disabled={pagina === 1} onClick={() => alCambiar(pagina - 1)} className={estilo}>
        Anterior
      </button>
      {numeros(pagina, total).map((n, i) =>
        n === null ? (
          <span key={`salto-${i}`} className="text-gris">
            …
          </span>
        ) : (
          <button key={n} type="button" aria-current={n === pagina ? 'page' : undefined} onClick={() => alCambiar(n)} className={estilo}>
            {n}
          </button>
        ),
      )}
      <button type="button" disabled={pagina === total} onClick={() => alCambiar(pagina + 1)} className={estilo}>
        Siguiente
      </button>
    </nav>
  )
}

export default Paginacion
