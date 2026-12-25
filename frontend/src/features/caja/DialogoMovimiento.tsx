import { useState, type FormEvent } from 'react'
import Desplegable from '../../components/Desplegable'
import Dialogo from '../../components/Dialogo'
import { boton, botonRojo, campo } from '../../components/estilos'
import { agregarMovimiento } from './almacen'
import SelectorMedio from '../socios/SelectorMedio'
import { categorias, type Medio, type Tipo } from './datos'

function DialogoMovimiento({ tipo, alCerrar }: { tipo: Tipo; alCerrar: () => void }) {
  const [categoria, setCategoria] = useState(categorias[tipo][0])
  const [medio, setMedio] = useState<Medio>('Efectivo')

  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (enviando) return
    const datos = new FormData(e.currentTarget)
    setError('')
    setEnviando(true)
    const fallo = await agregarMovimiento({
      tipo,
      concepto: String(datos.get('concepto')).trim(),
      categoria: String(datos.get('categoria')),
      monto: Number(datos.get('monto')),
      medio,
    })
    if (!fallo) return alCerrar()
    setError(fallo)
    setEnviando(false)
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
          <input name="monto" type="number" required min={1} max={100_000_000} step={1} className={campo} />
        </label>
        <SelectorMedio medio={medio} alCambiar={setMedio} />
        <p role="alert" className="font-bold text-alerta empty:hidden">
          {error}
        </p>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={alCerrar} className={boton}>
            Cancelar
          </button>
          <button type="submit" disabled={enviando} className={botonRojo}>
            Registrar
          </button>
        </div>
      </form>
    </Dialogo>
  )
}

export default DialogoMovimiento
