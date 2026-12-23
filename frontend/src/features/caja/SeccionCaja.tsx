import { useState } from 'react'
import Pestanas from '../../components/Pestanas'
import { conTransicion } from '../../lib/animaciones'
import type { Rol } from '../navegacion/menu'
import PantallaReportes from '../reportes/PantallaReportes'
import PantallaCaja from './PantallaCaja'

/** El dueño ve caja y reportes; recepción, solo la caja. */
function SeccionCaja({ rol }: { rol: Rol }) {
  const [vista, setVista] = useState(0)
  if (rol !== 'dueno') return <PantallaCaja />

  return (
    <div className="flex flex-col gap-5">
      <Pestanas nombre="Sección" opciones={['Caja', 'Reportes']} activa={vista} alCambiar={(i) => conTransicion(() => setVista(i))} />
      {vista === 0 ? <PantallaCaja /> : <PantallaReportes />}
    </div>
  )
}

export default SeccionCaja
