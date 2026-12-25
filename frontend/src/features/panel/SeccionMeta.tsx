import { useState, type FormEvent } from 'react'
import { boton, campo } from '../../components/estilos'
import { guardarAjustes, useAjustes } from './ajustes'

/** En Ajustes: el dueño define la meta del mes y si se ve en el panel. */
function SeccionMeta() {
  const { meta, mostrarMeta } = useAjustes()
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)

  const guardar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const datos = new FormData(e.currentTarget)
    const escrita = String(datos.get('meta'))
    setEnviando(true)
    const fallo = await guardarAjustes({ meta: escrita ? Number(escrita) : null, mostrarMeta: datos.get('mostrar') === 'on' })
    setEnviando(false)
    setAviso(fallo ?? 'Meta guardada.')
  }

  return (
    <form onSubmit={guardar} onChange={() => setAviso('')} className="flex w-full flex-col items-start gap-2">
      <label className="flex w-full flex-col gap-1 text-sm text-gris">
        Meta mensual de cobros
        <input name="meta" type="number" min={1} max={2_000_000_000} step={1} defaultValue={meta ?? ''} placeholder="Sin meta" className={campo} />
      </label>
      <label className="flex min-h-11 cursor-pointer items-center gap-3">
        <input name="mostrar" type="checkbox" defaultChecked={mostrarMeta} className="size-5 accent-rojo" />
        Mostrarla en el panel
      </label>
      <button type="submit" disabled={enviando} className={boton}>
        Guardar meta
      </button>
      <p role="status" className="text-sm text-gris empty:hidden">
        {aviso}
      </p>
    </form>
  )
}

export default SeccionMeta
