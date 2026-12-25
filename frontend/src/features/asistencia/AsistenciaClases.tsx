import { useState } from 'react'
import Pestanas from '../../components/Pestanas'
import { boton } from '../../components/estilos'
import { conTransicion } from '../../lib/animaciones'
import { horaActual } from '../../lib/horario'
import { diaDeHoy, esDomingo, fechasDeLaSemana } from '../../lib/semana'
import { delDia, marcarPresente, useClases, useInscripciones, usePresentes } from '../clases/almacen'
import BuscadorSocio from '../clases/BuscadorSocio'
import { mismoNombre, useProfesorVisto } from '../sesion/verComo'
import { useTodosLosSocios } from '../socios/almacen'

/** El profesor tilda quién asistió a sus clases de hoy. */
function AsistenciaClases() {
  const socios = useTodosLosSocios()
  const profesor = useProfesorVisto()
  const clases = delDia(useClases(), diaDeHoy()).filter((c) => profesor !== undefined && mismoNombre(c.profesor, profesor))
  const [error, setError] = useState('')
  const inscripciones = useInscripciones()
  const presentes = usePresentes()
  const [elegida, setElegida] = useState<string>()
  const [agregando, setAgregando] = useState(false)

  if (esDomingo() || clases.length === 0) return <p className="text-gris">Hoy no tienes clases.</p>

  // Sin elegir, se muestra la última que ya empezó.
  const clase = clases.find((c) => c.id === elegida) ?? clases.findLast((c) => c.hora <= horaActual()) ?? clases[0]
  const fecha = fechasDeLaSemana()[diaDeHoy()]
  const de = (lista: typeof inscripciones) => lista.filter((i) => i.claseId === clase.id && i.fecha === fecha).map((i) => i.numero)
  const anotados = de(inscripciones)
  const asistieron = de(presentes)
  // Los presentes van arriba; el resto conserva su orden.
  const numeros = [...new Set([...anotados, ...asistieron])].sort((a, b) => Number(asistieron.includes(b)) - Number(asistieron.includes(a)))
  const marcar = (numero: number, asistio: boolean) => {
    setError('')
    conTransicion(() => void marcarPresente(clase.id, numero, fecha, asistio).then((fallo) => setError(fallo ?? '')), true)
  }

  return (
    <div className="flex flex-col gap-4">
      <Pestanas
        nombre="Clase"
        opciones={clases.map((c) => `${c.hora} ${c.nombre}`)}
        activa={clases.indexOf(clase)}
        alCambiar={(i) =>
          conTransicion(() => {
            setElegida(clases[i].id)
            setAgregando(false)
          })
        }
      />
      <p role="alert" className="font-bold text-alerta empty:hidden">
        {error}
      </p>
      <section className="rounded-2xl bg-superficie px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-extrabold" aria-live="polite">
            {asistieron.length} de {numeros.length} presentes
          </h2>
          <button type="button" aria-expanded={agregando} onClick={() => setAgregando(!agregando)} className={boton}>
            Agregar a alguien
          </button>
        </div>
        {agregando && (
          <div className="mt-3">
            <BuscadorSocio accion="Marcar presente" excluidos={asistieron} alElegir={(n) => marcar(n, true)} />
          </div>
        )}
        {numeros.length === 0 ? (
          <p className="py-4 text-gris">Nadie se anotó en esta clase.</p>
        ) : (
          <ul key={clase.id} className="mt-2 divide-y divide-linea">
            {numeros.map((n) => {
              const presente = asistieron.includes(n)
              return (
                <li key={n} style={{ viewTransitionName: `presente-${n}` }}>
                  <label className="flex cursor-pointer items-center gap-4 py-4">
                    <input type="checkbox" checked={presente} onChange={() => marcar(n, !presente)} className="tilde size-6 accent-rojo" />
                    <span className="min-w-0 flex-1 truncate font-bold">{socios.find((s) => s.numero === n)?.nombre ?? `Cliente N.º ${n}`}</span>
                    <span className="text-gris">{presente ? (anotados.includes(n) ? 'Presente' : 'Presente, sin anotarse') : 'Anotado'}</span>
                  </label>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

export default AsistenciaClases
