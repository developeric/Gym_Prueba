import { botonRojo } from '../../components/estilos'
import { pesos } from '../../lib/formato'
import Avatar from '../socios/Avatar'
import { precios, textoVencimiento } from '../socios/cuotas'
import type { Socio } from '../socios/tipos'
import { avisoDe } from './aviso'

function ResultadoIngreso({ socio, repetido, alCobrar }: { socio: Socio; repetido: boolean; alCobrar: () => void }) {
  const aviso = avisoDe(socio)
  const cobro = aviso === 'vencida' || aviso === 'sin-pase'

  return (
    <div role="status" className={`entrada flex flex-wrap items-center gap-5 rounded-2xl border bg-superficie p-5 ${aviso ? 'border-rojo' : 'border-linea'}`}>
      <Avatar nombre={socio.nombre} tamano="mediano" />
      <div className="min-w-0 flex-1">
        <p className="text-2xl font-extrabold">{socio.nombre}</p>
        <p className="text-gris">{repetido ? 'Ya había ingresado hoy: no se cuenta dos veces.' : 'Ingreso registrado.'}</p>
        <p className={aviso ? 'font-bold text-alerta' : 'text-gris'}>
          {aviso === 'vencida' ? 'Cuota vencida: ' : ''}
          {aviso === 'sin-dias' ? 'Ya usó sus 3 días de esta semana' : textoVencimiento(socio)}
        </p>
      </div>
      {cobro && (
        <button type="button" onClick={alCobrar} className={botonRojo}>
          Cobrar {pesos(precios[socio.plan])}
        </button>
      )}
    </div>
  )
}

export default ResultadoIngreso
