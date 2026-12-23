import Panel from '../../components/Panel'
import { fechaCorta } from '../../lib/fechas'
import { pesos } from '../../lib/formato'
import { SOCIO_DEMO } from '../clases/datos'
import { useSocios } from './almacen'
import { estadoDe, precios, textoVencimiento } from './cuotas'
import HistorialPagos from './HistorialPagos'

function MiCuota() {
  const socio = useSocios().find((s) => s.numero === SOCIO_DEMO)
  if (!socio) return <p className="text-gris">Esta vista muestra al cliente N.º {SOCIO_DEMO}, que todavía no existe o está dado de baja.</p>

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
          {diario ? estado : `${fechaCorta(socio.vencimiento)} · ${estado}`} · Ves la app como {socio.nombre} (ejemplo)
        </p>
      </section>
      <Panel titulo="Mis pagos">
        <HistorialPagos numero={socio.numero} />
      </Panel>
    </div>
  )
}

export default MiCuota
