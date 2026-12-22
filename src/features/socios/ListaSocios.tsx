import { useState } from 'react'
import { campo } from '../../components/estilos'
import Paginacion from '../../components/Paginacion'
import { conTransicion } from '../../lib/animaciones'
import { estadoDe, type Estado } from './cuotas'
import FilaSocio from './FilaSocio'
import type { Socio } from './tipos'

const POR_PAGINA = 10
const filtros: ('Todos' | 'Inactivos' | Estado)[] = ['Todos', 'Vencida', 'Por vencer', 'Al día', 'Inactivos']

const sinAcentos = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

interface Props {
  socios: Socio[]
  elegido: number | null
  alElegir: (numero: number) => void
}

function ListaSocios({ socios, elegido, alElegir }: Props) {
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState<(typeof filtros)[number]>('Todos')
  const [pagina, setPagina] = useState(1)
  const [anterior, setAnterior] = useState(elegido)
  const compacta = elegido !== null

  const buscado = sinAcentos(busqueda.trim())
  const visibles = socios.filter(
    (s) =>
      // Los dados de baja solo aparecen en "Inactivos".
      (filtro === 'Inactivos' ? Boolean(s.baja) : !s.baja && (filtro === 'Todos' || estadoDe(s) === filtro)) &&
      sinAcentos(`${s.numero} ${s.nombre} ${s.telefono}`).includes(buscado),
  )
  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA))
  const actual = Math.min(pagina, paginas)

  // Si se abre un socio de otra página (por ejemplo, uno recién creado), se muestra la suya.
  if (elegido !== anterior) {
    setAnterior(elegido)
    const posicion = visibles.findIndex((s) => s.numero === elegido)
    if (posicion >= 0) setPagina(Math.floor(posicion / POR_PAGINA) + 1)
  }

  const desde = (actual - 1) * POR_PAGINA
  const enPagina = visibles.slice(desde, desde + POR_PAGINA)

  return (
    <section aria-label="Lista de socios" className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value)
            setPagina(1)
          }}
          placeholder="Buscar por nombre, número o teléfono"
          aria-label="Buscar socio"
          className={`${campo} min-w-56 flex-1 bg-superficie`}
        />
        <div role="group" aria-label="Filtrar por cuota" className="flex flex-wrap gap-1">
          {filtros.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={f === filtro}
              onClick={() => {
                setFiltro(f)
                setPagina(1)
              }}
              className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium text-gris aria-pressed:bg-tinta aria-pressed:text-superficie"
            >
              {f === 'Vencida' ? 'Vencidas' : f}
            </button>
          ))}
        </div>
      </div>

      {/* En grande: dos columnas que se leen de arriba hacia abajo. */}
      <ul className={`entrada-filas grid gap-3 ${compacta ? '' : 'grid-flow-col grid-cols-2 grid-rows-5'}`}>
        {enPagina.map((s) => (
          <FilaSocio key={s.numero} socio={s} compacta={compacta} elegido={s.numero === elegido} alElegir={() => alElegir(s.numero)} />
        ))}
      </ul>

      <p className="text-center text-sm text-gris">
        {visibles.length === 0 ? 'Ningún socio coincide con la búsqueda.' : `${desde + 1} a ${desde + enPagina.length} de ${visibles.length} socios`}
      </p>
      <Paginacion pagina={actual} total={paginas} alCambiar={(n) => conTransicion(() => setPagina(n))} />
    </section>
  )
}

export default ListaSocios
