import { crearSocio, siguienteNumero, useTodosLosSocios } from './almacen'
import FormularioSocio from './FormularioSocio'
import { cobrar } from './pagos'
import type { Socio } from './tipos'

interface Props {
  /** `problema` avisa que el cliente se creó pero no se pudo cobrar. */
  alCrear: (socio: Socio, problema: string | null) => void
  alCerrar: () => void
}

function AltaCliente({ alCrear, alCerrar }: Props) {
  const socios = useTodosLosSocios()

  return (
    <FormularioSocio
      socio={null}
      numero={siguienteNumero(socios)}
      alCerrar={alCerrar}
      alGuardar={async (datos, medio) => {
        const resultado = await crearSocio(datos)
        if ('error' in resultado) return resultado.error
        const fallo = await cobrar(resultado.socio.numero, medio, datos.plan)
        alCrear(resultado.socio, fallo && `Se creó a ${resultado.socio.nombre}, pero no se registró el pago. ${fallo}`)
        return null
      }}
    />
  )
}

export default AltaCliente
