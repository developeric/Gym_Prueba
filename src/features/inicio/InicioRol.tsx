import { useState } from 'react'
import { botonRojo } from '../../components/estilos'
import Indicadores from '../../components/Indicadores'
import Lista from '../../components/Lista'
import Panel from '../../components/Panel'
import { useIngresosDeHoy } from '../asistencia/almacen'
import { useClasesDeHoy } from '../clases/almacen'
import type { Rol } from '../navegacion/menu'
import { useSocios } from '../socios/almacen'
import AltaCliente from '../socios/AltaCliente'
import { usePagos } from '../socios/pagos'
import { inicioDe } from './datos'

function InicioRol({ rol }: { rol: Exclude<Rol, 'dueno'> }) {
  const inicio = inicioDe(rol, useSocios(), usePagos(), useIngresosDeHoy().length, useClasesDeHoy())
  const [creando, setCreando] = useState(false)
  const [aviso, setAviso] = useState('')

  return (
    <div className="entrada flex flex-col gap-5">
      {rol === 'recepcion' && (
        <div className="flex flex-wrap items-center justify-end gap-3">
          <p role="status" className="mr-auto text-sm text-gris">
            {aviso}
          </p>
          <button type="button" onClick={() => setCreando(true)} className={botonRojo}>
            Nuevo cliente
          </button>
        </div>
      )}
      <Indicadores datos={inicio.indicadores} />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(22rem,100%),1fr))] gap-3 sm:gap-5">
        {inicio.listas.map((l) => (
          <Panel key={l.titulo} titulo={l.titulo}>
            <Lista filas={l.filas} vacio={l.vacio} />
          </Panel>
        ))}
      </div>
      {creando && (
        <AltaCliente
          alCerrar={() => setCreando(false)}
          alCrear={(socio, guardado) => {
            setAviso(guardado ? `Se creó a ${socio.nombre}, cliente N.º ${socio.numero}.` : 'No se pudo guardar en este equipo.')
            setCreando(false)
          }}
        />
      )}
    </div>
  )
}

export default InicioRol
