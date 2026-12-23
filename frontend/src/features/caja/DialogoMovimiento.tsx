import type { FormEvent } from 'react'
import Dialogo from '../../components/Dialogo'
import { boton, botonRojo, campo } from '../../components/estilos'
import { hoy } from '../../lib/fechas'
import { horaActual } from '../../lib/horario'
import { agregarMovimiento } from './almacen'
import { categorias, medios, type Tipo } from './datos'

function DialogoMovimiento({ tipo, alCerrar }: { tipo: Tipo; alCerrar: () => void }) {
  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const datos = new FormData(e.currentTarget)
    agregarMovimiento({
      tipo,
      concepto: String(datos.get('concepto')).trim(),
      categoria: String(datos.get('categoria')),
      monto: Number(datos.get('monto')),
      medio: medios.find((m) => m === datos.get('medio')) ?? 'Efectivo',
      fecha: hoy(),
      hora: horaActual(),
    })
    alCerrar()
  }

  return (
    <Dialogo titulo={tipo === 'ingreso' ? 'Nuevo ingreso' : 'Nuevo egreso'} alCerrar={alCerrar}>
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-gris">
          Concepto
          <input name="concepto" required pattern=".*\S.*" className={campo} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          Categoría
          <select name="categoria" className={campo}>
            {categorias[tipo].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          Monto
          <input name="monto" type="number" required min={1} step={1} className={campo} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gris">
          Medio de pago
          <select name="medio" className={campo}>
            {medios.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={alCerrar} className={boton}>
            Cancelar
          </button>
          <button type="submit" className={botonRojo}>
            Registrar
          </button>
        </div>
      </form>
    </Dialogo>
  )
}

export default DialogoMovimiento
