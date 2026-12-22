import Indicadores from '../../components/Indicadores'
import Lista from '../../components/Lista'
import Panel from '../../components/Panel'
import type { Rol } from '../navegacion/menu'
import { useSocios } from '../socios/almacen'
import { inicioDe } from './datos'

function InicioRol({ rol }: { rol: Exclude<Rol, 'dueno'> }) {
  const inicio = inicioDe(rol, useSocios())

  return (
    <div className="entrada flex flex-col gap-5">
      <Indicadores datos={inicio.indicadores} />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(22rem,1fr))] gap-5">
        {inicio.listas.map((l) => (
          <Panel key={l.titulo} titulo={l.titulo}>
            <Lista filas={l.filas} vacio={l.vacio} />
          </Panel>
        ))}
      </div>
    </div>
  )
}

export default InicioRol
