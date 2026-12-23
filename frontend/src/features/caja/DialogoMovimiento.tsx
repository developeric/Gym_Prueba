import { useState, type FormEvent } from 'react'
import Desplegable from '../../components/Desplegable'
import Dialogo from '../../components/Dialogo'
import { boton, botonRojo, campo } from '../../components/estilos'
import { hoy } from '../../lib/fechas'
import { horaActual } from '../../lib/horario'
import { agregarMovimiento } from './almacen'
import SelectorMedio from '../socios/SelectorMedio'
import { categorias, type Medio, type Tipo } from './datos'

function DialogoMovimiento({ tipo, alCerrar }: { tipo: Tipo; alCerrar: () => void }) {
  const [categoria, setCategoria] = useState(categorias[tipo][0])
  const [medio, setMedio] = useState<Medio>('Efectivo')

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const datos = new FormData(e.currentTarget)
    agregarMovimiento({
      tipo,
      concepto: String(datos.get('concepto')).trim(),
      categoria: String(datos.get('categoria')),
      monto: Number(datos.get('monto')),
      medio,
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
        <Desplegable etiqueta="Categoría" name="categoria" opciones={categorias[tipo].map((c) => ({ valor: c, texto: c }))} valor={categoria} alCambiar={setCategoria} />
        <label className="flex flex-col gap-1 text-sm text-gris">
          Monto
          <input name="monto" type="number" required min={1} step={1} className={campo} />
        </label>
        <SelectorMedio medio={medio} alCambiar={setMedio} />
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
