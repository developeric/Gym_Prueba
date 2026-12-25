import { useState, type FormEvent } from 'react'
import Desplegable from '../../components/Desplegable'
import Dialogo from '../../components/Dialogo'
import { boton, botonRojo, campo } from '../../components/estilos'
import { SABADO } from '../../lib/horario'
import { dias } from '../../lib/semana'
import { supabase } from '../../lib/supabase'
import { agregarClase, darDeBajaClase, editarClase } from './almacen'
import type { Clase } from './datos'

interface Props {
  /** Con una clase se edita; sin ella se crea. */
  clase?: Clase
  diaInicial: number
  profesorFijo?: string
  /** La está creando un profesor con su propia cuenta. */
  esSuCuenta: boolean
  alCerrar: () => void
}

function FormularioClase({ clase, diaInicial, profesorFijo, esSuCuenta, alCerrar }: Props) {
  const [dia, setDia] = useState(clase?.dia ?? diaInicial)
  const [confirmando, setConfirmando] = useState(false)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const guardar = async (accion: () => Promise<string | null>) => {
    if (enviando) return
    setError('')
    setEnviando(true)
    const fallo = await accion()
    if (!fallo) return alCerrar()
    setError(fallo)
    setEnviando(false)
  }

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const campos = new FormData(e.currentTarget)
    const datos = { nombre: String(campos.get('nombre')).trim(), profesor: String(campos.get('profesor')).trim(), hora: String(campos.get('hora')), dia }
    void guardar(async () => {
      if (clase) return editarClase(clase.id, datos)
      return agregarClase(datos, esSuCuenta ? (await supabase.auth.getSession()).data.session?.user.id : undefined)
    })
  }

  return (
    <Dialogo titulo={clase ? 'Editar clase' : 'Nueva clase'} alCerrar={alCerrar}>
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-gris">
          Nombre de la clase
          <input name="nombre" required pattern=".*\S.*" defaultValue={clase?.nombre} className={campo} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          Profesor
          <input name="profesor" required pattern=".*\S.*" defaultValue={clase?.profesor ?? profesorFijo} readOnly={profesorFijo !== undefined} className={campo} />
        </label>
        <Desplegable etiqueta="Día (se repite cada semana)" opciones={dias.map((d, i) => ({ valor: i, texto: d }))} valor={dia} alCambiar={setDia} />
        <label className="flex flex-col gap-1 text-sm text-gris">
          Hora{dia === 5 ? ' (los sábados, de 13 a 22)' : ''}
          <input name="hora" type="time" required defaultValue={clase?.hora} min={dia === 5 ? `${SABADO.abre}:00` : undefined} max={dia === 5 ? `${SABADO.cierra}:00` : undefined} className={campo} />
        </label>
        <p role="alert" className="font-bold text-alerta empty:hidden">
          {error}
        </p>
        {confirmando && clase ? (
          <div className="flex flex-col gap-3">
            <p>La clase dejará de aparecer y se borran sus anotados de los próximos días. La asistencia pasada se conserva.</p>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setConfirmando(false)} className={boton}>
                Volver
              </button>
              <button type="button" disabled={enviando} onClick={() => void guardar(() => darDeBajaClase(clase.id))} className={botonRojo}>
                Dar de baja
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-end gap-3">
            {clase && (
              <button type="button" onClick={() => setConfirmando(true)} className="mr-auto min-h-11 cursor-pointer text-sm text-gris hover:text-alerta">
                Dar de baja
              </button>
            )}
            <button type="button" onClick={alCerrar} className={boton}>
              Cancelar
            </button>
            <button type="submit" disabled={enviando} className={botonRojo}>
              {clase ? 'Guardar' : 'Agregar clase'}
            </button>
          </div>
        )}
      </form>
    </Dialogo>
  )
}

export default FormularioClase
