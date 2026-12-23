import Desplegable from '../../components/Desplegable'
import { pesos } from '../../lib/formato'
import { precios } from './cuotas'
import { planes, type Plan } from './tipos'

const nombre = (plan: Plan) => (plan === 'Diario' ? 'Diario (hasta mañana 23:59)' : `${plan} por semana`)

function SelectorPlan({ plan, alCambiar }: { plan: Plan; alCambiar: (plan: Plan) => void }) {
  return <Desplegable etiqueta="Plan" opciones={planes.map((p) => ({ valor: p, texto: `${nombre(p)} · ${pesos(precios[p])}` }))} valor={plan} alCambiar={alCambiar} />
}

export default SelectorPlan
