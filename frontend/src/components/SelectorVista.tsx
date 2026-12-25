import { useSocios } from '../features/socios/almacen'
import type { Rol } from '../features/navegacion/menu'
import { useProfesores, useProfesorVisto, useSocioVisto, ver } from '../features/sesion/verComo'
import Desplegable from './Desplegable'

/** Para el dueño: elegir qué profesor o qué cliente muestran esas vistas. */
function SelectorVista({ rol }: { rol: Rol }) {
  const profesores = useProfesores()
  const profesor = useProfesorVisto()
  const socios = useSocios()
  const socio = useSocioVisto()

  if (rol === 'profesor') {
    if (profesores.length === 0) return <p className="text-sm text-gris">Todavía no hay clases con profesor.</p>
    return (
      <Desplegable etiqueta="Profesor" opciones={profesores.map((p) => ({ valor: p, texto: p }))} valor={profesor} alCambiar={(p) => ver({ profesor: p })} className="w-full" />
    )
  }
  if (rol !== 'socio') return null
  if (socios.length === 0) return <p className="text-sm text-gris">Todavía no hay clientes.</p>
  return (
    <Desplegable etiqueta="Cliente" opciones={socios.map((s) => ({ valor: s.numero, texto: s.nombre }))} valor={socio?.numero} alCambiar={(n) => ver({ socio: n })} className="w-full" />
  )
}

export default SelectorVista
