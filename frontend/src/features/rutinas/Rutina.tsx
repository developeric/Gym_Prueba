import Cargando from '../../components/Cargando'
import { lazy, Suspense, useState } from 'react'
import Pestanas from '../../components/Pestanas'
import { botonRojo } from '../../components/estilos'
import { conTransicion } from '../../lib/animaciones'
import { diaDeHoy, dias } from '../../lib/semana'
import { agregarEjercicio, quitarEjercicio, useRutinas } from './almacen'
import { grupos } from './datos'
import FormularioEjercicio from './FormularioEjercicio'

const Cuerpo3D = lazy(() => import('./Cuerpo3D'))

/** Ejercicios de un cliente y la figura 3D. Sin `editable` es solo de lectura. */
function Rutina({ numero, nombre, editable }: { numero: number; nombre: string; editable: boolean }) {
  const [dia, setDia] = useState(diaDeHoy)
  const [elegido, setElegido] = useState<string>()
  const [agregando, setAgregando] = useState(false)
  const [error, setError] = useState('')
  const lista = useRutinas()[numero]?.[dia] ?? []
  const marcado = lista.find((e) => e.id === elegido)
  // Con un ejercicio elegido se marcan sus músculos; si no, los de todo el día.
  const activos = grupos.filter((g) => (marcado ? marcado.grupo === g : lista.some((e) => e.grupo === g)))

  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(14rem,20rem)]">
      <section className="min-w-0 rounded-2xl bg-superficie p-4 sm:p-5">
        <h2 className="mb-3 text-2xl font-extrabold">{nombre}</h2>
        <Pestanas
          nombre="Día de la rutina"
          opciones={dias}
          activa={dia}
          alCambiar={(i) =>
            conTransicion(() => {
              setDia(i)
              setElegido(undefined)
            })
          }
        />
        {lista.length === 0 ? (
          <p className="py-6 text-gris">No hay ejercicios para el {dias[dia].toLowerCase()}.</p>
        ) : (
          <ul key={dia} className="entrada-filas mt-2 divide-y divide-linea">
            {lista.map((e) => (
              <li key={e.id} className="flex items-center gap-3">
                <button
                  type="button"
                  aria-pressed={e.id === elegido}
                  onClick={() => setElegido(e.id === elegido ? undefined : e.id)}
                  className="flex min-w-0 flex-1 cursor-pointer flex-wrap justify-between gap-x-4 py-4 text-left aria-pressed:text-alerta"
                >
                  <span className="font-bold">{e.nombre}</span>
                  <span className="text-gris">
                    {e.series} × {e.repeticiones}
                    {e.peso > 0 ? ` · ${e.peso} kg` : ''}
                  </span>
                </button>
                {editable && (
                  <button
                    type="button"
                    onClick={async () => setError((await quitarEjercicio(e.id)) ?? '')}
                    className="-my-2 min-h-11 cursor-pointer px-3 text-sm text-gris hover:text-alerta"
                  >
                    Quitar
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        <p role="alert" className="font-bold text-alerta empty:hidden">
          {error}
        </p>
        {editable && (
          <button type="button" onClick={() => setAgregando(true)} className={`${botonRojo} mt-4`}>
            Agregar ejercicio
          </button>
        )}
      </section>

      <section aria-label="Músculos" className="rounded-2xl xl:sticky xl:top-4 bg-superficie p-4 text-center">
        <p className="font-bold">{activos.length > 0 ? activos.join(', ') : 'Sin músculos marcados'}</p>
        <Suspense fallback={<Cargando texto="Cargando figura 3D…" className="h-96 xl:h-[32rem]" />}>
          <Cuerpo3D activos={activos} />
        </Suspense>
        <p className="text-sm text-gris">Arrastra para girar</p>
      </section>

      {agregando && (
        <FormularioEjercicio
          alCerrar={() => setAgregando(false)}
          alAgregar={(ejercicio) => agregarEjercicio(numero, dia, ejercicio)}
        />
      )}
    </div>
  )
}

export default Rutina
