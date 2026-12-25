import Panel from '../../components/Panel'
import { fechaCorta } from '../../lib/fechas'
import { pesos } from '../../lib/formato'
import { useSocioVisto } from '../sesion/verComo'
import { estadoDe, precios, textoVencimiento } from './cuotas'
import HistorialPagos from './HistorialPagos'

function MiCuota() {
  const socio = useSocioVisto()
  if (!socio) return <p className="text-gris">Todavía no hay clientes.</p>

  const estado = estadoDe(socio)
  const diario = socio.plan === 'Diario'

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-2xl bg-superficie px-6 py-5">
        <h2 className="text-gris">
          Plan {socio.plan} · {pesos(precios[socio.plan])} {diario ? 'por día' : 'por mes'}
        </h2>
        <p className={`text-4xl font-extrabold sm:text-5xl ${estado === 'Vencida' ? 'text-alerta' : ''}`}>{textoVencimiento(socio)}</p>
        <p className="text-gris">
          {diario ? estado : `${fechaCorta(socio.vencimiento)} · ${estado}`} · {socio.nombre}
        </p>
      </section>
      <Panel titulo="Mis pagos">
        <HistorialPagos numero={socio.numero} />
      </Panel>
    </div>
  )
}

export default MiCuota
