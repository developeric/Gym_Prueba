import { useState } from 'react'
import Pestanas from '../../components/Pestanas'
import { conTransicion } from '../../lib/animaciones'
import type { Rol } from '../navegacion/menu'
import PantallaRutinas from '../rutinas/PantallaRutinas'
import PantallaClases from './PantallaClases'

/** Dueño y profesor ven clases y rutinas; recepción y socio, solo las clases. */
function SeccionClases({ rol }: { rol: Rol }) {
  const [vista, setVista] = useState(0)
  if (rol === 'recepcion' || rol === 'socio') return <PantallaClases rol={rol} />

  return (
    <div className="flex flex-col gap-5">
      <Pestanas nombre="Sección" opciones={['Clases', 'Rutinas']} activa={vista} alCambiar={(i) => conTransicion(() => setVista(i))} />
      {vista === 0 ? <PantallaClases rol={rol} /> : <PantallaRutinas />}
    </div>
  )
}

export default SeccionClases
