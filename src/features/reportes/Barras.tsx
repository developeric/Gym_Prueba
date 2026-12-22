import { useState } from 'react'

export interface Serie {
  nombre: string
  /** Clase de fondo de Tailwind. */
  color: string
  valores: number[]
}

interface Props {
  titulo: string
  etiquetas: string[]
  series: Serie[]
  formato?: (valor: number) => string
  /** Nombre de la primera columna de la tabla. */
  columna: string
  /** Clase de altura de Tailwind. */
  alto?: string
  /** Con `alElegir`, cada grupo de barras se puede elegir. */
  elegida?: number
  alElegir?: (indice: number) => void
}

/** Gráfico de barras con detalle al pasar el cursor o enfocar, y tabla con los mismos datos. */
function Barras({ titulo, etiquetas, series, formato = String, columna, alto = 'h-44', elegida, alElegir }: Props) {
  const [activa, setActiva] = useState<number>()
  const maximo = Math.max(1, ...series.flatMap((s) => s.valores))
  const detalle = (i: number) => series.map((s) => `${series.length > 1 ? `${s.nombre} ` : ''}${formato(s.valores[i])}`).join(' · ')
  const mayor = series.length === 1 ? series[0].valores.indexOf(maximo) : -1

  return (
    <section className="min-w-0 rounded-2xl bg-superficie p-5">
      <h2 className="text-lg font-bold">{titulo}</h2>
      {series.length > 1 && (
        <p className="flex gap-4 text-sm text-gris">
          {series.map((s) => (
            <span key={s.nombre} className="flex items-center gap-1.5">
              <span className={`size-2.5 rounded-sm ${s.color}`} />
              {s.nombre}
            </span>
          ))}
        </p>
      )}
      <p aria-live="polite" className="min-h-6 text-sm">
        {activa !== undefined && <strong>{`${etiquetas[activa]}: ${detalle(activa)}`}</strong>}
      </p>

      <div className={`flex ${alto} items-stretch border-b border-linea`} onMouseLeave={() => setActiva(undefined)}>
        {etiquetas.map((etiqueta, i) => (
          <button
            key={etiqueta}
            type="button"
            aria-label={`${etiqueta}: ${detalle(i)}`}
            aria-pressed={alElegir ? i === elegida : undefined}
            onClick={alElegir && (() => alElegir(i))}
            onMouseEnter={() => setActiva(i)}
            onFocus={() => setActiva(i)}
            onBlur={() => setActiva(undefined)}
            className={`flex min-w-0 flex-1 items-end justify-center gap-px rounded-t-lg px-px hover:bg-fondo focus-visible:bg-fondo aria-pressed:bg-fondo aria-pressed:ring-1 aria-pressed:ring-linea ${alElegir ? 'cursor-pointer' : ''}`}
          >
            {series.map((s) => (
              <span key={s.nombre} className="relative flex h-full max-w-6 flex-1 items-end">
                <span className={`w-full rounded-t ${s.color}`} style={{ height: `${(s.valores[i] / maximo) * 88}%` }} />
                {i === mayor && <span className="absolute inset-x-0 top-0 text-center text-xs">{formato(maximo)}</span>}
              </span>
            ))}
          </button>
        ))}
      </div>
      <div aria-hidden="true" className="flex pt-1 text-center text-xs text-gris">
        {etiquetas.map((e, i) => (
          // Con muchas barras, en el celular se rotula una de cada cinco.
          <span key={e} className={`min-w-0 flex-1 ${etiquetas.length > 16 && i % 5 !== 0 ? 'max-sm:invisible' : ''}`}>
            {e}
          </span>
        ))}
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-gris">Ver tabla</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="text-gris">
              <th className="font-medium">{columna}</th>
              {series.map((s) => (
                <th key={s.nombre} className="text-right font-medium">
                  {s.nombre}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {etiquetas.map((e, i) => (
              <tr key={e} className="border-t border-linea">
                <td className="py-1">{e}</td>
                {series.map((s) => (
                  <td key={s.nombre} className="text-right tabular-nums">
                    {formato(s.valores[i])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}

export default Barras
