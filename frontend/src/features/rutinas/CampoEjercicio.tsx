import { useState } from 'react'
import { campo } from '../../components/estilos'
import { sugeridos, type Grupo } from './datos'

const sinAcentos = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Nombre libre, con sugerencias de ejercicios conocidos mientras se escribe. */
function CampoEjercicio({ alReconocer }: { alReconocer: (grupo: Grupo) => void }) {
  const [texto, setTexto] = useState('')
  const [abierto, setAbierto] = useState(false)
  const buscado = sinAcentos(texto.trim())
  const coincidencias = sugeridos.filter(([n]) => sinAcentos(n).includes(buscado)).slice(0, 5)

  const escribir = (valor: string) => {
    setTexto(valor)
    const conocido = sugeridos.find(([n]) => sinAcentos(n) === sinAcentos(valor.trim()))
    if (conocido) alReconocer(conocido[1])
  }

  return (
    <div
      className="relative flex flex-col gap-1"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setAbierto(false)
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !abierto) return
        e.preventDefault()
        setAbierto(false)
      }}
    >
      <label className="flex flex-col gap-1 text-sm text-gris">
        Ejercicio
        <input
          name="nombre"
          required
          pattern=".*\S.*"
          autoComplete="off"
          value={texto}
          onFocus={() => setAbierto(true)}
          onChange={(e) => {
            escribir(e.target.value)
            setAbierto(true)
          }}
          className={campo}
        />
      </label>
      <ul
        aria-label="Sugerencias"
        data-abierto={abierto && buscado !== '' && coincidencias.length > 0}
        className="menu-plegable absolute inset-x-0 top-full z-20 mt-1 rounded-2xl border border-linea bg-superficie p-1.5 shadow-lg"
      >
        {coincidencias.map(([n]) => (
          <li key={n}>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                escribir(n)
                setAbierto(false)
              }}
              className="w-full cursor-pointer rounded-xl px-3 py-2 text-left text-base text-tinta hover:bg-resalte hover:text-sobre-resalte"
            >
              {n}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default CampoEjercicio
