import type { FormEvent } from 'react'
import Dialogo from '../../components/Dialogo'
import { boton, botonRojo, campo } from '../../components/estilos'
import { diasDesdeHoy } from '../../lib/fechas'
import { planes, type Socio } from './tipos'

interface Props {
  socio: Socio | null
  numero: number
  alGuardar: (socio: Socio) => void
  alCerrar: () => void
}

function FormularioSocio({ socio, numero, alGuardar, alCerrar }: Props) {
  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const datos = new FormData(e.currentTarget)
    const nombre = String(datos.get('nombre')).trim()
    if (!nombre) return
    alGuardar({
      numero,
      nombre,
      telefono: String(datos.get('telefono')).trim(),
      plan: planes.find((p) => p === datos.get('plan')) ?? 'Mensual',
      vencimiento: String(datos.get('vencimiento')),
      ultimoPago: socio?.ultimoPago ?? '',
    })
  }

  return (
    <Dialogo titulo={socio ? `Editar socio N.º ${numero}` : 'Nuevo socio'} alCerrar={alCerrar}>
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-gris">
          Nombre y apellido
          <input name="nombre" required pattern=".*\S.*" defaultValue={socio?.nombre} className={campo} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          Teléfono
          <input name="telefono" type="tel" defaultValue={socio?.telefono} className={campo} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          Plan
          <select name="plan" defaultValue={socio?.plan ?? 'Mensual'} className={campo}>
            {planes.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          Vencimiento de la cuota
          <input name="vencimiento" type="date" required defaultValue={socio?.vencimiento ?? diasDesdeHoy(0)} className={campo} />
        </label>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={alCerrar} className={boton}>
            Cancelar
          </button>
          <button type="submit" className={botonRojo}>
            Guardar socio
          </button>
        </div>
      </form>
    </Dialogo>
  )
}

export default FormularioSocio
