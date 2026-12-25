import { useState, type FormEvent } from 'react'
import Dialogo from '../../components/Dialogo'
import { boton, botonRojo, campo } from '../../components/estilos'
import { pesos } from '../../lib/formato'
import { guardarCierre } from './almacen'
import { textoDiferencia } from './diferencia'

interface Props {
  /** Lo que entró menos lo que salió en efectivo. */
  efectivoDelDia: number
  /** Con cuánto se propone que empezó el día: se puede corregir. */
  cambioInicial: number
  alCerrar: () => void
}

function DialogoCierre({ efectivoDelDia, cambioInicial, alCerrar }: Props) {
  const [cambio, setCambio] = useState(String(cambioInicial))
  const [contado, setContado] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const esperado = Number(cambio) + efectivoDelDia

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    if (enviando) return
    setError('')
    setEnviando(true)
    const fallo = await guardarCierre({ cambioInicial: Number(cambio), contado: Number(contado), esperado })
    if (!fallo) return alCerrar()
    setError(fallo)
    setEnviando(false)
  }

  return (
    <Dialogo titulo="Cerrar caja" alCerrar={alCerrar}>
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-gris">
          Cambio con el que empezó el día
          <input type="number" required min={0} max={100_000_000} step={1} value={cambio} onChange={(e) => setCambio(e.target.value)} className={campo} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          Efectivo contado ahora
          <input type="number" required min={0} max={100_000_000} step={1} value={contado} onChange={(e) => setContado(e.target.value)} className={campo} />
        </label>
        <p aria-live="polite">
          Debería haber <strong>{pesos(esperado)}</strong>.{contado !== '' && <strong> {textoDiferencia(Number(contado) - esperado)}.</strong>}
        </p>
        <p role="alert" className="font-bold text-alerta empty:hidden">
          {error}
        </p>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={alCerrar} className={boton}>
            Cancelar
          </button>
          <button type="submit" disabled={enviando} className={botonRojo}>
            Guardar cierre
          </button>
        </div>
      </form>
    </Dialogo>
  )
}

export default DialogoCierre
