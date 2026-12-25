import { useState, type FormEvent } from 'react'
import Dialogo from '../../components/Dialogo'
import { boton, botonRojo, campo } from '../../components/estilos'
import { diasDesdeHoy, hoy } from '../../lib/fechas'
import { pesos } from '../../lib/formato'
import type { Medio } from '../caja/datos'
import { precios } from './cuotas'
import { esDni, limpiarDni } from './dni'
import SelectorMedio from './SelectorMedio'
import SelectorPlan from './SelectorPlan'
import type { Plan, Socio } from './tipos'

interface Props {
  socio: Socio | null
  numero: number
  /** Devuelve el mensaje de error, o null si se guardó. */
  alGuardar: (socio: Socio, medio: Medio) => Promise<string | null>
  alCerrar: () => void
}

/** Alta con cobro incluido; al editar se puede corregir además el vencimiento. */
function FormularioSocio({ socio, numero, alGuardar, alCerrar }: Props) {
  const [plan, setPlan] = useState<Plan>(socio?.plan ?? '6 días')
  const [medio, setMedio] = useState<Medio>('Efectivo')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const datos = new FormData(e.currentTarget)
    const nombre = String(datos.get('nombre')).trim()
    const dni = limpiarDni(String(datos.get('dni')))
    if (!nombre || enviando) return
    if (!esDni(dni)) return setError('El DNI debe tener entre 6 y 9 números.')
    setError('')
    setEnviando(true)
    const fallo = await alGuardar(
      {
        numero,
        dni,
        nombre,
        telefono: String(datos.get('telefono')).trim(),
        plan,
        // Sin pagar todavía, queda con fecha de ayer.
        vencimiento: socio ? String(datos.get('vencimiento')) : diasDesdeHoy(-1),
        ultimoPago: socio?.ultimoPago ?? '',
        alta: socio ? socio.alta : hoy(),
        baja: socio?.baja,
      },
      medio,
    )
    // Si se guardó, quien abrió el formulario lo cierra.
    if (fallo) {
      setError(fallo)
      setEnviando(false)
    }
  }

  return (
    <Dialogo titulo={socio ? `Editar cliente N.º ${numero}` : `Nuevo cliente N.º ${numero}`} alCerrar={alCerrar}>
      <form onSubmit={enviar} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm text-gris">
          Nombre y apellido
          <input name="nombre" required pattern=".*\S.*" maxLength={60} defaultValue={socio?.nombre} className={campo} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          DNI
          <input name="dni" required inputMode="numeric" autoComplete="off" defaultValue={socio?.dni} className={campo} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          Teléfono
          <input
            name="telefono"
            type="tel"
            required
            maxLength={25}
            // Al menos 6 números; se admiten espacios, +, guiones y paréntesis.
            pattern="(?=(?:\D*\d){6})[\d\s+\(\)\-]+"
            title="Al menos 6 números"
            defaultValue={socio?.telefono}
            className={campo}
          />
        </label>
        <SelectorPlan plan={plan} alCambiar={setPlan} />
        {socio && (
          <label className="flex flex-col gap-1 text-sm text-gris">
            Vencimiento de la cuota
            <input name="vencimiento" type="date" required defaultValue={socio.vencimiento} className={campo} />
          </label>
        )}
        {!socio && <SelectorMedio medio={medio} alCambiar={setMedio} />}
        <p role="alert" className="font-bold text-alerta empty:hidden">
          {error}
        </p>
        <div className="sticky -bottom-5 flex flex-wrap justify-end gap-2 bg-modal py-3 max-sm:[&>button]:px-3 sm:-bottom-7 sm:gap-3">
          <button type="button" onClick={alCerrar} className={boton}>
            Cancelar
          </button>
          <button type="submit" disabled={enviando} className={botonRojo}>
            {socio ? 'Guardar cambios' : `Crear y cobrar ${pesos(precios[plan])}`}
          </button>
        </div>
      </form>
    </Dialogo>
  )
}

export default FormularioSocio
