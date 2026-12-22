import { useState, type FormEvent } from 'react'
import Dialogo from '../../components/Dialogo'
import Indicadores from '../../components/Indicadores'
import Paginacion from '../../components/Paginacion'
import Panel from '../../components/Panel'
import { boton, botonRojo, campo } from '../../components/estilos'
import { conTransicion } from '../../lib/animaciones'
import { pesos } from '../../lib/formato'
import { useSocios } from '../socios/almacen'
import { estadoDe, precios } from '../socios/cuotas'
import { cobrar } from '../socios/pagos'
import type { Socio } from '../socios/tipos'
import { avisoDeHorario } from '../../lib/horario'
import { registrarIngreso, useIngresosDeHoy } from './almacen'
import Autoservicio from './Autoservicio'
import ResultadoIngreso from './ResultadoIngreso'

const POR_PAGINA = 10
const hora = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })
const sinAcentos = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Un número coincide solo con ese socio; un texto, con los nombres que lo contienen. */
function buscar(socios: Socio[], texto: string): Socio[] {
  const buscado = sinAcentos(texto.trim())
  if (!buscado) return []
  if (/^\d+$/.test(buscado)) return socios.filter((s) => s.numero === Number(buscado))
  return socios.filter((s) => sinAcentos(s.nombre).includes(buscado))
}

function PantallaAsistencia() {
  const socios = useSocios()
  const deHoy = useIngresosDeHoy()
  const horario = avisoDeHorario()
  const [texto, setTexto] = useState('')
  const [ultimo, setUltimo] = useState<{ numero: number; repetido: boolean }>()
  const [pagina, setPagina] = useState(1)
  const [cobrando, setCobrando] = useState(false)
  const [autoservicio, setAutoservicio] = useState(false)

  const porNumero = new Map(socios.map((s) => [s.numero, s]))
  const coincidencias = buscar(socios, texto)
  const socio = ultimo ? porNumero.get(ultimo.numero) : undefined
  const vencidos = deHoy.filter((i) => {
    const s = porNumero.get(i.numero)
    return s && estadoDe(s) === 'Vencida'
  }).length

  const paginas = Math.max(1, Math.ceil(deHoy.length / POR_PAGINA))
  const actual = Math.min(pagina, paginas)
  const enPagina = deHoy.slice((actual - 1) * POR_PAGINA, actual * POR_PAGINA)

  const ingresar = (numero: number) => {
    setUltimo({ numero, repetido: !registrarIngreso(numero) })
    setTexto('')
    setPagina(1)
  }

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    // Con varias coincidencias hay que elegir, para no registrar a otra persona.
    if (coincidencias.length === 1) ingresar(coincidencias[0].numero)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-end gap-3">
        {horario && <p className="mr-auto font-bold text-alerta">{horario}</p>}
        <button type="button" onClick={() => conTransicion(() => setAutoservicio(true))} className={boton}>
          Modo autoservicio
        </button>
      </div>

      <form onSubmit={enviar}>
        <input
          type="search"
          autoFocus
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escribe nombre o número de socio y presiona Enter"
          aria-label="Registrar ingreso"
          className={`${campo} bg-superficie py-5 text-xl`}
        />
      </form>

      {texto.trim() && (
        <ul aria-label="Coincidencias" className="divide-y divide-linea rounded-2xl bg-superficie px-3">
          {coincidencias.slice(0, 6).map((s) => (
            <li key={s.numero}>
              <button type="button" onClick={() => ingresar(s.numero)} className="flex w-full cursor-pointer justify-between gap-4 px-3 py-3 text-left">
                <span className="font-bold">{s.nombre}</span>
                <span className="text-gris">Registrar ingreso · N.º {s.numero}</span>
              </button>
            </li>
          ))}
          {coincidencias.length === 0 && <li className="px-3 py-3 text-gris">Ningún socio coincide.</li>}
          {coincidencias.length > 6 && <li className="px-3 py-3 text-gris">Escribe más para ver el resto.</li>}
        </ul>
      )}

      {socio && ultimo && <ResultadoIngreso key={socio.numero} socio={socio} repetido={ultimo.repetido} alCobrar={() => setCobrando(true)} />}

      <Indicadores
        datos={[
          { nombre: 'Ingresos hoy', valor: String(deHoy.length), detalle: 'Desde la medianoche' },
          { nombre: 'Con cuota vencida', valor: String(vencidos), detalle: 'Entre los ingresos de hoy', alerta: vencidos > 0 },
        ]}
      />

      <Panel titulo="Ingresos de hoy">
        {deHoy.length === 0 ? (
          <p className="py-3 text-gris">Todavía no ingresó nadie hoy.</p>
        ) : (
          <ul className="entrada-filas divide-y divide-linea">
            {enPagina.map((i) => {
              const s = porNumero.get(i.numero)
              const estado = s && estadoDe(s)
              return (
                <li key={i.momento} className="flex gap-4 py-3">
                  <span className="w-14 shrink-0 font-bold">{hora.format(i.momento)}</span>
                  <span className="min-w-0 flex-1 truncate">{s?.nombre ?? `Socio N.º ${i.numero}`}</span>
                  <span className={estado === 'Vencida' ? 'font-bold text-alerta' : 'text-gris'}>{estado}</span>
                </li>
              )
            })}
          </ul>
        )}
        <div className="pt-3">
          <Paginacion pagina={actual} total={paginas} alCambiar={(n) => conTransicion(() => setPagina(n))} />
        </div>
      </Panel>

      {cobrando && socio && (
        <Dialogo titulo="Registrar pago" alCerrar={() => setCobrando(false)}>
          <p className="mb-5">
            {socio.nombre} · plan {socio.plan} · <strong>{pesos(precios[socio.plan])}</strong>
          </p>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setCobrando(false)} className={boton}>
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                cobrar(socio)
                setCobrando(false)
              }}
              className={botonRojo}
            >
              Confirmar pago
            </button>
          </div>
        </Dialogo>
      )}

      {autoservicio && <Autoservicio socios={socios} alSalir={() => conTransicion(() => setAutoservicio(false))} />}
    </div>
  )
}

export default PantallaAsistencia
