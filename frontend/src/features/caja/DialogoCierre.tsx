import { useState, type FormEvent } from 'react'
import Dialogo from '../../components/Dialogo'
import { boton, botonRojo, campo } from '../../components/estilos'
import { hoy } from '../../lib/fechas'
import { pesos } from '../../lib/formato'
import { guardarCierre } from './almacen'
import { textoDiferencia } from './diferencia'

/** `efectivoDelDia` es lo que entró menos lo que salió en efectivo. */
function DialogoCierre({ efectivoDelDia, alCerrar }: { efectivoDelDia: number; alCerrar: () => void }) {
  const [cambio, setCambio] = useState('0')
  const [contado, setContado] = useState('')
  const esperado = Number(cambio) + efectivoDelDia

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    guardarCierre({ fecha: hoy(), cambioInicial: Number(cambio), contado: Number(contado), esperado })
    alCerrar()
  }

  return (
    <Dialogo titulo="Cerrar caja" alCerrar={alCerrar}>
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-gris">
          Cambio con el que empezó el día
          <input type="number" required min={0} value={cambio} onChange={(e) => setCambio(e.target.value)} className={campo} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          Efectivo contado ahora
          <input type="number" required min={0} value={contado} onChange={(e) => setContado(e.target.value)} className={campo} />
        </label>
        <p aria-live="polite">
          Debería haber <strong>{pesos(esperado)}</strong>.{contado !== '' && <strong> {textoDiferencia(Number(contado) - esperado)}.</strong>}
        </p>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={alCerrar} className={boton}>
            Cancelar
          </button>
          <button type="submit" className={botonRojo}>
            Guardar cierre
          </button>
        </div>
      </form>
    </Dialogo>
  )
}

export default DialogoCierre
