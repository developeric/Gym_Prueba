import { guardarSocios, siguienteNumero, useTodosLosSocios } from './almacen'
import FormularioSocio from './FormularioSocio'
import { cobrar } from './pagos'
import type { Socio } from './tipos'

interface Props {
  alCrear: (socio: Socio, guardado: boolean) => void
  alCerrar: () => void
}

function AltaCliente({ alCrear, alCerrar }: Props) {
  const socios = useTodosLosSocios()

  return (
    <FormularioSocio
      socio={null}
      numero={siguienteNumero(socios)}
      alCerrar={alCerrar}
      alGuardar={(socio, cobrarAhora, medio) => {
        const creado = guardarSocios([socio])
        const cobrado = cobrarAhora ? cobrar(socio, medio) : true
        alCrear(socio, creado && cobrado)
      }}
    />
  )
}

export default AltaCliente
