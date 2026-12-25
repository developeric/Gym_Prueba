import { useState } from 'react'
import Dialogo from '../../components/Dialogo'
import { boton, botonRojo } from '../../components/estilos'
import { pesos } from '../../lib/formato'

interface Props {
  concepto: string
  monto: number
  /** Qué más pasa al anular. */
  aclaracion?: string
  /** Devuelve el mensaje de error, o null si se anuló. */
  alAnular: () => Promise<string | null>
  alCerrar: () => void
}

function DialogoAnular({ concepto, monto, aclaracion, alAnular, alCerrar }: Props) {
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const anular = async () => {
    setError('')
    setEnviando(true)
    const fallo = await alAnular()
    if (!fallo) return alCerrar()
    setError(fallo)
    setEnviando(false)
  }

  return (
    <Dialogo titulo={aclaracion ? 'Anular cobro' : 'Anular movimiento'} alCerrar={alCerrar}>
      <p className="mb-5">
        Se anulará «{concepto}» por {pesos(monto)}. {aclaracion} Quedará en la lista, sin sumar, y no se puede deshacer.
      </p>
      <p role="alert" className="mb-3 font-bold text-alerta empty:hidden">
        {error}
      </p>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={alCerrar} className={boton}>
          Cancelar
        </button>
        <button type="button" onClick={anular} disabled={enviando} className={botonRojo}>
          Anular
        </button>
      </div>
    </Dialogo>
  )
}

export default DialogoAnular
