import { useState } from 'react'
import { campo } from '../../components/estilos'
import Paginacion from '../../components/Paginacion'
import { conTransicion } from '../../lib/animaciones'
import { useSocios } from '../socios/almacen'
import Rutina from './Rutina'

const POR_PAGINA = 10
const sinAcentos = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

function PantallaRutinas() {
  const socios = useSocios()
  const [busqueda, setBusqueda] = useState('')
  const [pagina, setPagina] = useState(1)
  const [elegido, setElegido] = useState<number>()
  const buscado = sinAcentos(busqueda.trim())
  const visibles = socios.filter((s) => sinAcentos(`${s.numero} ${s.nombre}`).includes(buscado))
  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA))
  const actual = Math.min(pagina, paginas)
  const socio = socios.find((s) => s.numero === elegido)

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <select
        aria-label="Cliente"
        value={socio?.numero ?? ''}
        onChange={(e) => setElegido(Number(e.target.value))}
        className={`${campo} lg:hidden`}
      >
        <option value="" disabled>
          Elige un cliente
        </option>
        {socios.map((s) => (
          <option key={s.numero} value={s.numero}>
            {s.nombre}
          </option>
        ))}
      </select>
      <section aria-label="Clientes" className="hidden lg:flex flex-col gap-2 rounded-2xl bg-superficie p-3">
        <input
          type="search"
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value)
            setPagina(1)
          }}
          placeholder="Buscar cliente"
          aria-label="Buscar cliente"
          className={campo}
        />
        <ul>
          {visibles.slice((actual - 1) * POR_PAGINA, actual * POR_PAGINA).map((s) => (
            <li key={s.numero}>
              <button
                type="button"
                aria-current={s.numero === socio?.numero ? 'true' : undefined}
                onClick={() => conTransicion(() => setElegido(s.numero))}
                className="w-full cursor-pointer truncate rounded-lg px-3 py-2.5 text-left aria-[current=true]:bg-fondo aria-[current=true]:font-bold aria-[current=true]:text-alerta"
              >
                {s.nombre}
              </button>
            </li>
          ))}
        </ul>
        {visibles.length === 0 && <p className="px-3 text-sm text-gris">Ningún cliente coincide.</p>}
        <Paginacion pagina={actual} total={paginas} alCambiar={setPagina} />
      </section>
      {socio ? (
        <Rutina key={socio.numero} numero={socio.numero} nombre={socio.nombre} editable />
      ) : (
        <p className="rounded-2xl bg-superficie p-6 text-center text-gris">Elige un cliente para ver su rutina.</p>
      )}
    </div>
  )
}

export default PantallaRutinas
