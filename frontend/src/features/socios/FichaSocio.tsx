import { boton, botonRojo } from '../../components/estilos'
import { fechaCorta } from '../../lib/fechas'
import { pesos } from '../../lib/formato'
import Avatar from './Avatar'
import { estadoDe, motivoSinCobro, precios, puedeCobrar, textoVencimiento } from './cuotas'
import HistorialPagos from './HistorialPagos'
import type { Pago } from './pagos'
import type { Socio } from './tipos'

interface Props {
  socio: Socio
  alPagar: () => void
  alEditar: () => void
  alCambiarBaja: () => void
  alCerrar: () => void
  /** El dueño anula cualquier cobro; recepción, solo los de hoy. */
  esDueno: boolean
  alAnular: (pago: Pago) => void
}

function FichaSocio({ socio, alPagar, alEditar, alCambiarBaja, alCerrar, esDueno, alAnular }: Props) {
  // Con un pase vigente se puede abrir igual, para pasarlo a un plan mensual.
  const cobrable = socio.plan === 'Diario' || puedeCobrar(socio)
  const datos = [
    ['Número', String(socio.numero).padStart(4, '0')],
    ['DNI', socio.dni || 'Sin DNI'],
    ['Teléfono', socio.telefono || 'Sin teléfono'],
    ['Plan', `${socio.plan} · ${pesos(precios[socio.plan])}`],
    ['Vencimiento', socio.plan === 'Diario' ? 'Hasta el día siguiente al pago' : fechaCorta(socio.vencimiento)],
    ['Último pago', socio.ultimoPago ? fechaCorta(socio.ultimoPago) : 'Sin pagos'],
  ]

  return (
    <article className="entrada rounded-2xl bg-superficie p-5 sm:p-9 lg:sticky lg:top-4">
      <div className="flex items-start justify-between">
        <Avatar nombre={socio.nombre} tamano="grande" />
        <button
          type="button"
          onClick={alCerrar}
          aria-label="Cerrar ficha"
          className="cursor-pointer rounded-xl border border-linea p-2.5 text-gris hover:text-tinta"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <h2 className="mt-4 text-2xl font-extrabold wrap-break-word sm:text-3xl">{socio.nombre}</h2>
      <p className={!socio.baja && estadoDe(socio) === 'Vencida' ? 'font-bold text-alerta' : 'text-gris'}>
        {socio.baja ? `Dado de baja el ${fechaCorta(socio.baja)}` : textoVencimiento(socio)}
      </p>
      <dl className="my-6 divide-y divide-linea">
        {datos.map(([nombre, valor]) => (
          <div key={nombre} className="grid grid-cols-[7rem_1fr] sm:grid-cols-[10rem_1fr] py-3">
            <dt className="text-gris">{nombre}</dt>
            <dd className="font-medium">{valor}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-3">
        {socio.baja ? (
          <button type="button" onClick={alCambiarBaja} className={botonRojo}>
            Reactivar
          </button>
        ) : (
          <>
            <button type="button" onClick={alPagar} disabled={!cobrable} className={botonRojo}>
              Registrar pago
            </button>
            <button type="button" onClick={alEditar} className={boton}>
              Editar
            </button>
            <button type="button" onClick={alCambiarBaja} className={`${boton} ml-auto`}>
              Dar de baja
            </button>
          </>
        )}
      </div>
      {!socio.baja && !cobrable && <p className="mt-3 text-sm text-gris">{motivoSinCobro(socio)}</p>}
      <h3 className="mt-7 text-lg font-bold">Historial de pagos</h3>
      <div className="max-h-64 overflow-y-auto">
        <HistorialPagos numero={socio.numero} esDueno={esDueno} alAnular={alAnular} />
      </div>
    </article>
  )
}

export default FichaSocio
