import { useState } from 'react'
import { campo } from '../../components/estilos'
import { useSocios } from '../socios/almacen'

const sinAcentos = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

function BuscadorSocio({ excluidos, alElegir }: { excluidos: number[]; alElegir: (numero: number) => void }) {
  const [texto, setTexto] = useState('')
  const buscado = sinAcentos(texto.trim())
  const socios = useSocios()
  const resultados = buscado
    ? socios.filter((s) => !excluidos.includes(s.numero) && sinAcentos(`${s.numero} ${s.nombre}`).includes(buscado)).slice(0, 5)
    : []

  return (
    <div>
      <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Nombre o número de cliente" aria-label="Buscar cliente para anotar" className={campo} />
      <ul className="divide-y divide-linea">
        {resultados.map((s) => (
          <li key={s.numero}>
            <button
              type="button"
              onClick={() => {
                alElegir(s.numero)
                setTexto('')
              }}
              className="flex w-full cursor-pointer justify-between gap-3 py-2.5 text-left"
            >
              <span className="font-bold">{s.nombre}</span>
              <span className="text-gris">Anotar</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default BuscadorSocio
