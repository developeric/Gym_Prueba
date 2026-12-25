import { useState, type FormEvent } from 'react'
import Desplegable from '../../components/Desplegable'
import Dialogo from '../../components/Dialogo'
import { boton, botonRojo, campo } from '../../components/estilos'
import CampoEjercicio from './CampoEjercicio'
import { grupos, type Ejercicio, type Grupo } from './datos'

interface Props {
  /** Devuelve el mensaje de error, o null si se guardó. */
  alAgregar: (e: Omit<Ejercicio, 'id'>) => Promise<string | null>
  alCerrar: () => void
}

function FormularioEjercicio({ alAgregar, alCerrar }: Props) {
  const [grupo, setGrupo] = useState<Grupo>('Pecho')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (enviando) return
    const datos = new FormData(e.currentTarget)
    setError('')
    setEnviando(true)
    const fallo = await alAgregar({
      nombre: String(datos.get('nombre')).trim(),
      grupo,
      series: Number(datos.get('series')),
      repeticiones: Number(datos.get('repeticiones')),
      peso: Number(datos.get('peso')),
    })
    if (!fallo) return alCerrar()
    setError(fallo)
    setEnviando(false)
  }

  const numero = (nombre: string, etiqueta: string, valor: number, min: number, max: number) => (
    <label className="flex flex-col gap-1 text-sm text-gris">
      {etiqueta}
      <input name={nombre} type="number" required min={min} max={max} step={nombre === 'peso' ? 0.5 : 1} defaultValue={valor} className={campo} />
    </label>
  )

  return (
    <Dialogo titulo="Agregar ejercicio" alCerrar={alCerrar}>
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <CampoEjercicio alReconocer={setGrupo} />
        <Desplegable etiqueta="Músculos" opciones={grupos.map((g) => ({ valor: g, texto: g }))} valor={grupo} alCambiar={setGrupo} />
        <div className="grid grid-cols-3 gap-3">
          {numero('series', 'Series', 3, 1, 100)}
          {numero('repeticiones', 'Repeticiones', 12, 1, 1000)}
          {numero('peso', 'Peso (kg)', 0, 0, 1000)}
        </div>
        <p role="alert" className="font-bold text-alerta empty:hidden">
          {error}
        </p>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={alCerrar} className={boton}>
            Cancelar
          </button>
          <button type="submit" disabled={enviando} className={botonRojo}>
            Agregar ejercicio
          </button>
        </div>
      </form>
    </Dialogo>
  )
}

export default FormularioEjercicio
