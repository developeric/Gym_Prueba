import { useRef, useState, type ChangeEvent } from 'react'
import { boton, botonRojo } from '../../components/estilos'
import { fechaCorta } from '../../lib/fechas'
import { useIngresos } from '../asistencia/almacen'
import { useCierres, useTodasLasLineas } from '../caja/almacen'
import { useClases, useInscripciones, usePresentes } from '../clases/almacen'
import { useRutinas } from '../rutinas/almacen'
import { useTodosLosSocios } from '../socios/almacen'
import { descargarCopia, leerCopia, restaurar, type Copia } from './copia'

/** Solo para el dueño: descargar todo y cargar una copia. */
function SeccionRespaldo() {
  const todo = {
    socios: useTodosLosSocios(),
    lineas: useTodasLasLineas(),
    cierres: useCierres(),
    clases: useClases(),
    inscripciones: useInscripciones(),
    presentes: usePresentes(),
    rutinas: useRutinas(),
    ingresos: useIngresos(),
  }
  const archivo = useRef<HTMLInputElement>(null)
  const [copia, setCopia] = useState<Copia>()
  const [aviso, setAviso] = useState('')

  const descargar = async () => {
    setAviso('')
    try {
      // La librería de Excel se carga solo cuando hace falta.
      const { descargarExcel } = await import('./excel')
      await descargarExcel(todo)
      descargarCopia()
      setAviso('Se descargaron el Excel y la copia de respaldo.')
    } catch {
      setAviso('No se pudo descargar. Inténtalo de nuevo.')
    }
  }

  const elegir = async (e: ChangeEvent<HTMLInputElement>) => {
    const elegido = e.target.files?.[0]
    e.target.value = ''
    if (!elegido) return
    const leida = leerCopia(await elegido.text())
    setCopia(leida ?? undefined)
    setAviso(leida ? '' : 'Ese archivo no es una copia de respaldo de la app.')
  }

  return (
    <section aria-label="Respaldo" className="flex w-full flex-col gap-3 border-t border-linea pt-4">
      <h3 className="font-bold">Respaldo</h3>
      <button type="button" onClick={descargar} className={botonRojo}>
        Descargar todo
      </button>
      <input ref={archivo} type="file" accept=".json" onChange={elegir} className="hidden" />
      <button type="button" onClick={() => archivo.current?.click()} className={boton}>
        Cargar copia
      </button>
      {copia && (
        <div className="rounded-xl border border-rojo p-3">
          <p className="mb-3 text-sm">
            La copia es del {fechaCorta(copia.fecha)}. Reemplazará los datos guardados en este equipo y no se puede deshacer. Los socios, pagos, ingresos y la caja no cambian: están en Supabase.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCopia(undefined)} className={boton}>
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                if (restaurar(copia)) window.location.reload()
                else setAviso('No entra en este equipo: se dejaron los datos que había.')
              }}
              className={botonRojo}
            >
              Reemplazar
            </button>
          </div>
        </div>
      )}
      <p role="status" className="text-sm text-gris">
        {aviso}
      </p>
    </section>
  )
}

export default SeccionRespaldo
