import { useState, type FormEvent } from 'react'
import Dialogo from '../../components/Dialogo'
import { boton, botonRojo, campo } from '../../components/estilos'
import { diasDesdeHoy, hoy } from '../../lib/fechas'
import { pesos } from '../../lib/formato'
import type { Medio } from '../caja/datos'
import { precios } from './cuotas'
import SelectorMedio from './SelectorMedio'
import { planes, type Plan, type Socio } from './tipos'

interface Props {
  socio: Socio | null
  numero: number
  alGuardar: (socio: Socio, cobrarAhora: boolean, medio: Medio) => void
  alCerrar: () => void
}

/** Alta con nombre, teléfono y plan; al editar se puede corregir además el vencimiento. */
function FormularioSocio({ socio, numero, alGuardar, alCerrar }: Props) {
  const [plan, setPlan] = useState<Plan>(socio?.plan ?? '6 días')
  const [medio, setMedio] = useState<Medio>('Efectivo')

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const datos = new FormData(e.currentTarget)
    const nombre = String(datos.get('nombre')).trim()
    if (!nombre) return
    const boton = (e.nativeEvent as SubmitEvent).submitter
    alGuardar(
      {
        numero,
        nombre,
        telefono: String(datos.get('telefono')).trim(),
        plan,
        // Sin pagar todavía, queda con fecha de ayer.
        vencimiento: socio ? String(datos.get('vencimiento')) : diasDesdeHoy(-1),
        ultimoPago: socio?.ultimoPago ?? '',
        alta: socio ? socio.alta : hoy(),
      },
      boton?.getAttribute('value') === 'cobrar',
      medio,
    )
  }

  return (
    <Dialogo titulo={socio ? `Editar cliente N.º ${numero}` : `Nuevo cliente N.º ${numero}`} alCerrar={alCerrar}>
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-gris">
          Nombre y apellido
          <input name="nombre" required pattern=".*\S.*" defaultValue={socio?.nombre} className={campo} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          Teléfono
          <input name="telefono" type="tel" required defaultValue={socio?.telefono} className={campo} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          Plan
          <select value={plan} onChange={(e) => setPlan(planes.find((p) => p === e.target.value) ?? plan)} className={campo}>
            {planes.map((p) => (
              <option key={p} value={p}>
                {p === 'Diario' ? 'Diario (pase por el día)' : `${p} por semana`} · {pesos(precios[p])}
              </option>
            ))}
          </select>
        </label>
        {socio && (
          <label className="flex flex-col gap-1 text-sm text-gris">
            Vencimiento de la cuota
            <input name="vencimiento" type="date" required defaultValue={socio.vencimiento} className={campo} />
          </label>
        )}
        {!socio && <SelectorMedio medio={medio} alCambiar={setMedio} />}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={alCerrar} className={boton}>
            Cancelar
          </button>
          {socio ? (
            <button type="submit" className={botonRojo}>
              Guardar cambios
            </button>
          ) : (
            <>
              <button type="submit" value="cobrar" className={botonRojo}>
                Crear y cobrar {pesos(precios[plan])}
              </button>
              <button type="submit" value="sin-cobrar" className={boton}>
                Crear sin cobrar
              </button>
            </>
          )}
        </div>
      </form>
    </Dialogo>
  )
}

export default FormularioSocio
