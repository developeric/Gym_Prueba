import { useSocioVisto } from '../sesion/verComo'
import Rutina from './Rutina'

function MiRutina() {
  const socio = useSocioVisto()
  if (!socio) return <p className="text-gris">Todavía no hay clientes.</p>

  return <Rutina key={socio.numero} numero={socio.numero} nombre={`Rutina de ${socio.nombre}`} editable={false} />
}

export default MiRutina
