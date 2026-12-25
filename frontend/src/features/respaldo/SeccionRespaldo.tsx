import { useState } from 'react'
import { botonRojo } from '../../components/estilos'
import { useIngresos } from '../asistencia/almacen'
import { useCierres, useTodasLasLineas } from '../caja/almacen'
import { useInscripciones, usePresentes, useTodasLasClases } from '../clases/almacen'
import { useRutinas } from '../rutinas/almacen'
import { useTodosLosSocios } from '../socios/almacen'

/** Solo para el dueño: descargar todo en Excel. */
function SeccionRespaldo() {
  const todo = {
    socios: useTodosLosSocios(),
    lineas: useTodasLasLineas(),
    cierres: useCierres(),
    clases: useTodasLasClases(),
    inscripciones: useInscripciones(),
    presentes: usePresentes(),
    rutinas: useRutinas(),
    ingresos: useIngresos(),
  }
  const [aviso, setAviso] = useState('')

  const descargar = async () => {
    setAviso('')
    try {
      // La librería de Excel se carga solo cuando hace falta.
      const { descargarExcel } = await import('./excel')
      await descargarExcel(todo)
      setAviso('Se descargó el Excel.')
    } catch {
      setAviso('No se pudo descargar. Inténtalo de nuevo.')
    }
  }

  return (
    <section aria-label="Respaldo" className="flex w-full flex-col gap-3 border-t border-linea pt-4">
      <h3 className="font-bold">Respaldo</h3>
      <button type="button" onClick={descargar} className={botonRojo}>
        Descargar todo
      </button>
      <p role="status" className="text-sm text-gris">
        {aviso}
      </p>
    </section>
  )
}

export default SeccionRespaldo
