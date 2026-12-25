import { useState } from 'react'
import Dialogo from '../../components/Dialogo'
import { boton, botonRojo } from '../../components/estilos'
import { pesos } from '../../lib/formato'
import type { Medio } from '../caja/datos'
import { motivoSinCobro, precios, puedeCobrar } from './cuotas'
import { cobrar } from './pagos'
import SelectorMedio from './SelectorMedio'
import SelectorPlan from './SelectorPlan'
import type { Plan, Socio } from './tipos'

interface Props {
  socio: Socio
  alCobrado: () => void
  alCerrar: () => void
}

function DialogoCobro({ socio, alCobrado, alCerrar }: Props) {
  // El plan con el que se abrió: `socio` se actualiza en cuanto se cobra.
  const [actual] = useState(socio.plan)
  const [plan, setPlan] = useState<Plan>(socio.plan)
  const [medio, setMedio] = useState<Medio>('Efectivo')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const confirmar = async () => {
    setError('')
    setEnviando(true)
    const fallo = await cobrar(socio.numero, medio, plan)
    if (!fallo) return alCobrado()
    setError(fallo)
    setEnviando(false)
  }

  return (
    <Dialogo titulo="Registrar pago" alCerrar={alCerrar}>
      <div className="flex flex-col gap-3">
        <p>
          <strong>{socio.nombre}</strong>
        </p>
        <SelectorPlan plan={plan} alCambiar={setPlan} />
        <SelectorMedio medio={medio} alCambiar={setMedio} />
        {plan !== actual && (
          <p className="text-sm text-gris">
            Pasa del plan {actual} al plan {plan}.
          </p>
        )}
        {!enviando && !puedeCobrar(socio, plan) && <p className="text-sm font-bold">{motivoSinCobro(socio)}</p>}
      </div>
      <p role="alert" className="mt-3 font-bold text-alerta empty:hidden">
        {error}
      </p>
      <div className="mt-5 flex justify-end gap-3">
        <button type="button" onClick={alCerrar} className={boton}>
          Cancelar
        </button>
        <button type="button" onClick={confirmar} disabled={enviando || !puedeCobrar(socio, plan)} className={botonRojo}>
          {enviando ? 'Registrando…' : `Cobrar ${pesos(precios[plan])}`}
        </button>
      </div>
    </Dialogo>
  )
}

export default DialogoCobro
