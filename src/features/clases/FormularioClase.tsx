import { useState, type FormEvent } from 'react'
import Dialogo from '../../components/Dialogo'
import { boton, botonRojo, campo } from '../../components/estilos'
import { SABADO } from '../../lib/horario'
import { dias } from '../../lib/semana'
import { agregarClase } from './almacen'

function FormularioClase({ diaInicial, alCerrar }: { diaInicial: number; alCerrar: () => void }) {
  const [dia, setDia] = useState(diaInicial)

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const datos = new FormData(e.currentTarget)
    agregarClase({ nombre: String(datos.get('nombre')).trim(), profesor: String(datos.get('profesor')).trim(), hora: String(datos.get('hora')), dia })
    alCerrar()
  }

  return (
    <Dialogo titulo="Nueva clase" alCerrar={alCerrar}>
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-gris">
          Nombre de la clase
          <input name="nombre" required pattern=".*\S.*" className={campo} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          Profesor
          <input name="profesor" required pattern=".*\S.*" className={campo} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          Día (se repite cada semana)
          <select value={dia} onChange={(e) => setDia(Number(e.target.value))} className={campo}>
            {dias.map((d, i) => (
              <option key={d} value={i}>
                {d}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          Hora{dia === 5 ? ' (los sábados, de 13 a 22)' : ''}
          <input name="hora" type="time" required min={dia === 5 ? `${SABADO.abre}:00` : undefined} max={dia === 5 ? `${SABADO.cierra}:00` : undefined} className={campo} />
        </label>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={alCerrar} className={boton}>
            Cancelar
          </button>
          <button type="submit" className={botonRojo}>
            Agregar clase
          </button>
        </div>
      </form>
    </Dialogo>
  )
}

export default FormularioClase
