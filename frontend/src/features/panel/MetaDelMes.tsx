import { lazy, Suspense } from 'react'
import Cargando from '../../components/Cargando'
import { pesos } from '../../lib/formato'
import { useEsCelular } from '../../lib/useEsCelular'
import { useSocios } from '../socios/almacen'
import { resumen } from '../socios/cuotas'
import { usePagos } from '../socios/pagos'
import { useAjustes } from './ajustes'

const Mancuerna3D = lazy(() => import('./Mancuerna3D'))

function MetaDelMes() {
  const actual = resumen(useSocios(), usePagos()).pagosDelMes
  const celular = useEsCelular()
  const ajustes = useAjustes()
  // null: sin meta cargada o el dueño eligió no mostrarla.
  const meta = ajustes.mostrarMeta ? ajustes.meta : null

  return (
    <section className="grid overflow-hidden sm:h-96 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] rounded-3xl bg-linear-to-br from-superficie from-40% to-degradado px-4 py-3 sm:p-8 shadow-[0_18px_40px_-12px_#1a1b1e1f] dark:shadow-none">
      <div className="self-center">
        <h2 className="text-gris">Pagos del mes</h2>
        <p className="text-3xl sm:my-2 font-extrabold tracking-tight sm:text-5xl xl:text-6xl">{pesos(actual)}</p>
        {meta !== null && (
          <>
            <progress
              value={actual}
              max={meta}
              aria-label="Avance hacia la meta del mes"
              className="llenar my-2 block sm:my-4 h-2 w-full appearance-none overflow-hidden rounded-full [&::-moz-progress-bar]:bg-rojo [&::-webkit-progress-bar]:bg-linea [&::-webkit-progress-value]:bg-rojo"
            />
            <p className="text-gris max-sm:text-sm">
              {Math.round((actual / meta) * 100)} % de la meta · {actual < meta ? `faltan ${pesos(meta - actual)}` : 'meta cumplida'}
            </p>
          </>
        )}
      </div>
      {/* En el celular manda la cifra: la mancuerna no se carga. */}
      {!celular && (
        <Suspense fallback={<Cargando texto="Cargando modelo 3D…" />}>
          <Mancuerna3D />
        </Suspense>
      )}
    </section>
  )
}

export default MetaDelMes
