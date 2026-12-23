import Indicadores from '../../components/Indicadores'
import Lista from '../../components/Lista'
import Panel from '../../components/Panel'
import { pesos } from '../../lib/formato'
import { useIngresosDeHoy } from '../asistencia/almacen'
import { useSocios, useTodosLosSocios } from '../socios/almacen'
import { resumen } from '../socios/cuotas'
import { usePagos } from '../socios/pagos'
import { useClasesDeHoy } from '../clases/almacen'
import { filasDeVencimientos } from './datos'
import MetaDelMes from './MetaDelMes'

function PanelDueno() {
  const r = resumen(useSocios(), usePagos())
  const deHoy = useIngresosDeHoy()
  const inactivos = useTodosLosSocios().filter((s) => s.baja).length
  const clasesDeHoy = useClasesDeHoy()

  return (
    <div className="entrada flex flex-col gap-3 sm:gap-5">
      <MetaDelMes />
      <Indicadores
        cuadradas
        datos={[
          { nombre: 'Socios activos', valor: String(r.activos), detalle: `de ${r.registrados} registrados` },
          { nombre: 'Ingresos hoy', valor: String(deHoy.length), detalle: 'Desde la medianoche' },
          { nombre: 'Cuotas vencidas', valor: String(r.vencidos), detalle: `${pesos(r.pendiente)} pendientes`, alerta: true },
          { nombre: 'Socios inactivos', valor: String(inactivos), detalle: 'Dados de baja' },
        ]}
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(22rem,100%),1fr))] gap-3 sm:gap-5">
        <Panel titulo="Vencimientos">
          <Lista filas={filasDeVencimientos(r.urgentes)} vacio="No hay cuotas por vencer." />
        </Panel>
        <Panel titulo="Clases de hoy">
          <Lista filas={clasesDeHoy} vacio="Hoy no hay clases." />
        </Panel>
      </div>
    </div>
  )
}

export default PanelDueno
