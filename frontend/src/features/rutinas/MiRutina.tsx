import { SOCIO_DEMO } from '../clases/datos'
import { useSocios } from '../socios/almacen'
import Rutina from './Rutina'

function MiRutina() {
  const socio = useSocios().find((s) => s.numero === SOCIO_DEMO)
  if (!socio) return <p className="text-gris">No se encontró el cliente de ejemplo.</p>

  return <Rutina numero={socio.numero} nombre={`Rutina de ${socio.nombre} (ejemplo)`} editable={false} />
}

export default MiRutina
