import { useState } from 'react'
import Dialogo from '../../components/Dialogo'
import { boton, botonRojo } from '../../components/estilos'
import { pesos } from '../../lib/formato'
import type { Medio } from '../caja/datos'
import { precios } from './cuotas'
import SelectorMedio from './SelectorMedio'
import type { Socio } from './tipos'

function DialogoCobro({ socio, alCobrar, alCerrar }: { socio: Socio; alCobrar: (medio: Medio) => void; alCerrar: () => void }) {
  const [medio, setMedio] = useState<Medio>('Efectivo')

  return (
    <Dialogo titulo="Registrar pago" alCerrar={alCerrar}>
      <p className="mb-4">
        {socio.nombre} · plan {socio.plan} · <strong>{pesos(precios[socio.plan])}</strong>
      </p>
      <SelectorMedio medio={medio} alCambiar={setMedio} />
      <div className="mt-5 flex justify-end gap-3">
        <button type="button" onClick={alCerrar} className={boton}>
          Cancelar
        </button>
        <button type="button" onClick={() => alCobrar(medio)} className={botonRojo}>
          Confirmar pago
        </button>
      </div>
    </Dialogo>
  )
}

export default DialogoCobro
