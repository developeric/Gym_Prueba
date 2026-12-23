import { campo } from '../../components/estilos'
import { medios, type Medio } from '../caja/datos'

function SelectorMedio({ medio, alCambiar }: { medio: Medio; alCambiar: (medio: Medio) => void }) {
  return (
    <label className="flex flex-col gap-1 text-sm text-gris">
      Medio de pago
      <select value={medio} onChange={(e) => alCambiar(medios.find((m) => m === e.target.value) ?? medio)} className={campo}>
        {medios.map((m) => (
          <option key={m}>{m}</option>
        ))}
      </select>
    </label>
  )
}

export default SelectorMedio
