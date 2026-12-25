import { useState } from 'react'
import { boton } from '../../components/estilos'
import Indicadores from '../../components/Indicadores'
import Paginacion from '../../components/Paginacion'
import Panel from '../../components/Panel'
import { conTransicion } from '../../lib/animaciones'
import { fechaCorta, hoy } from '../../lib/fechas'
import { pesos } from '../../lib/formato'
import { anularPago } from '../socios/pagos'
import { anularMovimiento, neto, useCierres, useTodasLasLineas, type Linea } from './almacen'
import { medios, type Tipo } from './datos'
import DialogoAnular from './DialogoAnular'
import DialogoCierre from './DialogoCierre'
import DialogoMovimiento from './DialogoMovimiento'
import { textoDiferencia } from './diferencia'

const POR_PAGINA = 10
const horaCorta = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })

type Abierto = { tipo: 'movimiento'; de: Tipo } | { tipo: 'cierre' } | { tipo: 'anular'; linea: Linea } | null

function PantallaCaja() {
  const [abierto, setAbierto] = useState<Abierto>(null)
  const [pagina, setPagina] = useState(1)
  const deHoy = useTodasLasLineas().filter((l) => l.fecha === hoy())
  const cierres = useCierres()
  const cierre = cierres.find((c) => c.fecha === hoy())
  const efectivo = neto(deHoy.filter((l) => l.medio === 'Efectivo'))
  const paginas = Math.max(1, Math.ceil(deHoy.length / POR_PAGINA))
  const actual = Math.min(pagina, paginas)
  const cerrar = () => setAbierto(null)

  return (
    <div className="flex flex-col gap-4">
      <Indicadores
        datos={[
          ...medios.map((m) => {
            const suyas = deHoy.filter((l) => l.medio === m && !l.anulado)
            return { nombre: m, valor: pesos(neto(suyas)), detalle: suyas.length === 1 ? '1 movimiento' : `${suyas.length} movimientos` }
          }),
          {
            nombre: 'Saldo del día',
            valor: pesos(neto(deHoy)),
            detalle: 'Ingresos menos egresos',
            alerta: neto(deHoy) < 0,
            destacado: true,
          },
        ]}
      />

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setAbierto({ tipo: 'movimiento', de: 'ingreso' })} className={`${boton} max-sm:flex-1`}>
          Ingreso
        </button>
        <button type="button" onClick={() => setAbierto({ tipo: 'movimiento', de: 'egreso' })} className={`${boton} max-sm:flex-1`}>
          Egreso
        </button>
        <button type="button" onClick={() => setAbierto({ tipo: 'cierre' })} className={`${boton} ml-auto max-sm:w-full`}>
          {cierre ? 'Volver a cerrar caja' : 'Cerrar caja'}
        </button>
      </div>

      {cierre && (
        <p role="status" className="rounded-2xl border border-linea bg-superficie px-5 py-4">
          Caja cerrada: contado {pesos(cierre.contado)} de {pesos(cierre.esperado)}.{' '}
          <strong className={cierre.contado === cierre.esperado ? '' : 'text-alerta'}>{textoDiferencia(cierre.contado - cierre.esperado)}.</strong>
          {cierre.cambioInicial + efectivo !== cierre.esperado && ' Hubo movimientos en efectivo después del cierre.'}
        </p>
      )}

      <Panel titulo="Movimientos de hoy">
        {deHoy.length === 0 ? (
          <p className="py-3 text-gris">Todavía no hay movimientos hoy.</p>
        ) : (
          <ul className="entrada-filas divide-y divide-linea">
            {deHoy.slice((actual - 1) * POR_PAGINA, actual * POR_PAGINA).map((l) => (
              <li key={l.id} className="flex items-center gap-3 py-3 sm:gap-4">
                <span className="w-14 shrink-0 text-gris max-sm:hidden">{l.hora}</span>
                <span className="min-w-0 flex-1">
                  <span className={`block truncate font-bold ${l.anulado ? 'text-gris line-through' : ''}`}>{l.concepto}</span>
                  <span className="text-sm text-gris">
                    <span className="sm:hidden">{l.hora} · </span>
                    {l.categoria} · {l.medio}
                    {l.anulado && ` · Anulado por ${l.anulado.nombre} a las ${horaCorta.format(l.anulado.momento)}`}
                  </span>
                </span>
                {l.anulable && !l.anulado && (
                  <button type="button" onClick={() => setAbierto({ tipo: 'anular', linea: l })} className="-my-2 min-h-11 cursor-pointer px-3 text-sm text-gris hover:text-alerta">
                    Anular
                  </button>
                )}
                <span className={`shrink-0 text-right font-bold sm:w-28 ${l.anulado ? 'text-gris line-through' : l.tipo === 'egreso' ? 'text-alerta' : ''}`}>
                  {l.tipo === 'egreso' ? '−' : '+'}
                  {pesos(l.monto)}
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="pt-3">
          <Paginacion pagina={actual} total={paginas} alCambiar={(n) => conTransicion(() => setPagina(n))} />
        </div>
      </Panel>

      {cierres.some((c) => c.fecha !== hoy()) && (
        <Panel titulo="Cierres anteriores">
          <ul className="divide-y divide-linea">
            {cierres
              .filter((c) => c.fecha !== hoy())
              .slice(0, 5)
              .map((c) => (
                <li key={c.fecha} className="flex justify-between gap-4 py-3">
                  <span>{fechaCorta(c.fecha)}</span>
                  <span className={c.contado === c.esperado ? 'text-gris' : 'font-bold text-alerta'}>{textoDiferencia(c.contado - c.esperado)}</span>
                </li>
              ))}
          </ul>
        </Panel>
      )}

      {abierto?.tipo === 'movimiento' && <DialogoMovimiento tipo={abierto.de} alCerrar={cerrar} />}
      {abierto?.tipo === 'cierre' && (
        <DialogoCierre
          efectivoDelDia={efectivo}
          // Al volver a cerrar se mantiene el de hoy; si no, lo contado la última vez.
          cambioInicial={cierre?.cambioInicial ?? cierres.find((c) => c.fecha < hoy())?.contado ?? 0}
          alCerrar={cerrar}
        />
      )}
      {abierto?.tipo === 'anular' && (
        <DialogoAnular
          concepto={abierto.linea.concepto}
          monto={abierto.linea.monto}
          aclaracion={abierto.linea.manual ? undefined : 'El vencimiento y el plan del socio vuelven a como estaban antes.'}
          alAnular={() => (abierto.linea.manual ? anularMovimiento : anularPago)(abierto.linea.id)}
          alCerrar={cerrar}
        />
      )}
    </div>
  )
}

export default PantallaCaja
