import { useState } from 'react'
import { boton, campo } from '../../components/estilos'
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
  const [desplegado, setDesplegado] = useState(false)
  const [anterior, setAnterior] = useState(elegido)
  const compacta = elegido !== null

  const buscado = sinAcentos(busqueda.trim())
  // Al escribir se busca entre todos, sin importar el filtro. Los inactivos van al final.
  const visibles = socios
    .filter((s) => {
      if (buscado) return sinAcentos(`${s.numero} ${String(s.numero).padStart(4, '0')} ${s.dni} ${s.nombre} ${s.telefono}`).includes(buscado)
      if (filtro === 'Todos') return true
      return filtro === 'Inactivos' ? Boolean(s.baja) : !s.baja && estadoDe(s) === filtro
    })
    .sort((a, b) => Number(Boolean(a.baja)) - Number(Boolean(b.baja)))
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

  const nombreDe = (f: (typeof filtros)[number]) => (f === 'Vencida' ? 'Vencidas' : f)
  const opciones = filtros.map((f) => (
    <button
      key={f}
      type="button"
      aria-pressed={f === filtro}
      onClick={() => {
        setFiltro(f)
        setPagina(1)
        setDesplegado(false)
      }}
      className="cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-sm max-lg:py-2.5 max-lg:text-left font-medium text-gris aria-pressed:bg-tinta aria-pressed:text-superficie"
    >
      {nombreDe(f)}
    </button>
  ))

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
          placeholder="Nombre, DNI, número o teléfono"
          aria-label="Buscar socio"
          className={`${campo} min-w-0 flex-1 lg:basis-56 bg-superficie`}
        />
        {/* Hasta la compu, los filtros se despliegan en una lista. */}
        <div
          className="relative lg:hidden"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setDesplegado(false)
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setDesplegado(false)
          }}
        >
          <button type="button" aria-expanded={desplegado} onClick={() => setDesplegado(!desplegado)} className={`${boton} flex items-center gap-2 py-3`}>
            {filtro === 'Todos' ? 'Filtros' : nombreDe(filtro)}
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          <div
            role="group"
            aria-label="Filtrar por cuota"
            data-abierto={desplegado}
            className="menu-plegable absolute right-0 z-20 mt-2 flex w-48 flex-col gap-1 rounded-xl border border-linea bg-superficie p-2 shadow-lg [&>button:not([aria-pressed=true]):hover]:bg-linea [&>button:not([aria-pressed=true]):hover]:text-tinta"
          >
            {opciones}
          </div>
        </div>
        <div role="group" aria-label="Filtrar por cuota" className="hidden flex-wrap gap-1 lg:flex">
          {opciones}
        </div>
      </div>

      {/* En grande: dos columnas que se leen de arriba hacia abajo. */}
      <ul className={`entrada-filas grid gap-3 ${compacta ? 'grid-cols-1' : 'grid-cols-2 max-sm:gap-2 lg:grid-flow-col lg:grid-rows-5'}`}>
        {enPagina.map((s) => (
          <FilaSocio key={s.numero} socio={s} compacta={compacta} elegido={s.numero === elegido} alElegir={() => alElegir(s.numero)} />
        ))}
      </ul>

      <p className="text-center text-sm text-gris">
        {visibles.length === 0 ? 'Ningún socio coincide con la búsqueda.' : `${desde + 1} a ${desde + enPagina.length} de ${visibles.length} ${visibles.length === 1 ? 'socio' : 'socios'}`}
      </p>
      <Paginacion pagina={actual} total={paginas} alCambiar={(n) => conTransicion(() => setPagina(n))} />
    </section>
  )
}

export default ListaSocios
