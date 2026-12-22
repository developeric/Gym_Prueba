import { lazy, Suspense } from 'react'
import { pesos } from '../../lib/formato'
import { useSocios } from '../socios/almacen'
import { resumen } from '../socios/cuotas'
import { usePagos } from '../socios/pagos'
import { metaDelMes as meta } from './datos'

const Mancuerna3D = lazy(() => import('./Mancuerna3D'))

function MetaDelMes() {
  const actual = resumen(useSocios(), usePagos()).pagosDelMes
  const avance = Math.round((actual / meta) * 100)

  return (
    <section className="grid h-96 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] overflow-hidden rounded-3xl bg-linear-to-br from-superficie from-40% to-degradado p-8 shadow-[0_18px_40px_-12px_#1a1b1e1f] dark:shadow-none">
      <div className="self-center">
        <h2 className="text-gris">Pagos del mes</h2>
        <p className="my-2 text-5xl font-extrabold tracking-tight xl:text-6xl">{pesos(actual)}</p>
        <progress
          value={actual}
          max={meta}
          aria-label="Avance hacia la meta del mes"
          className="llenar my-4 block h-2 w-full appearance-none overflow-hidden rounded-full [&::-moz-progress-bar]:bg-rojo [&::-webkit-progress-bar]:bg-linea [&::-webkit-progress-value]:bg-rojo"
        />
        <p className="text-gris">
          {avance} % de la meta · {actual < meta ? `faltan ${pesos(meta - actual)}` : 'meta cumplida'}
        </p>
      </div>
      <Suspense fallback={<p className="self-center text-center text-gris">Cargando modelo 3D…</p>}>
        <Mancuerna3D />
      </Suspense>
    </section>
  )
}

export default MetaDelMes
