import Desplegable from '../../components/Desplegable'
import { medios, type Medio } from '../caja/datos'

function SelectorMedio({ medio, alCambiar }: { medio: Medio; alCambiar: (medio: Medio) => void }) {
  return <Desplegable etiqueta="Medio de pago" opciones={medios.map((m) => ({ valor: m, texto: m }))} valor={medio} alCambiar={alCambiar} />
}

export default SelectorMedio
