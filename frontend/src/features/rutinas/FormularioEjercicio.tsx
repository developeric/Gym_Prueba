import { useState, type FormEvent } from 'react'
import Dialogo from '../../components/Dialogo'
import { boton, botonRojo, campo } from '../../components/estilos'
import { grupos, sugeridos, type Ejercicio, type Grupo } from './datos'

function FormularioEjercicio({ alAgregar, alCerrar }: { alAgregar: (e: Ejercicio) => void; alCerrar: () => void }) {
  const [grupo, setGrupo] = useState<Grupo>('Pecho')

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const datos = new FormData(e.currentTarget)
    alAgregar({
      id: crypto.randomUUID(),
      nombre: String(datos.get('nombre')).trim(),
      grupo,
      series: Number(datos.get('series')),
      repeticiones: Number(datos.get('repeticiones')),
      peso: Number(datos.get('peso')),
    })
  }

  const numero = (nombre: string, etiqueta: string, valor: number, min: number) => (
    <label className="flex flex-col gap-1 text-sm text-gris">
      {etiqueta}
      <input name={nombre} type="number" required min={min} step={nombre === 'peso' ? 0.5 : 1} defaultValue={valor} className={campo} />
    </label>
  )

  return (
    <Dialogo titulo="Agregar ejercicio" alCerrar={alCerrar}>
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-gris">
          Ejercicio
          <input
            name="nombre"
            required
            pattern=".*\S.*"
            list="ejercicios"
            onChange={(e) => {
              const conocido = sugeridos.find(([n]) => n === e.target.value)
              if (conocido) setGrupo(conocido[1])
            }}
            className={campo}
          />
          <datalist id="ejercicios">
            {sugeridos.map(([n]) => (
              <option key={n} value={n} />
            ))}
          </datalist>
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          Músculos
          <select value={grupo} onChange={(e) => setGrupo(grupos.find((g) => g === e.target.value) ?? grupo)} className={campo}>
            {grupos.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-3 gap-3">
          {numero('series', 'Series', 3, 1)}
          {numero('repeticiones', 'Repeticiones', 12, 1)}
          {numero('peso', 'Peso (kg)', 0, 0)}
        </div>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={alCerrar} className={boton}>
            Cancelar
          </button>
          <button type="submit" className={botonRojo}>
            Agregar ejercicio
          </button>
        </div>
      </form>
    </Dialogo>
  )
}

export default FormularioEjercicio
