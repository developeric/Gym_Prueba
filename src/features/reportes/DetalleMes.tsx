import Pestanas from '../../components/Pestanas'
import { pesos } from '../../lib/formato'
import Barras from './Barras'
import { millones } from './millones'

interface Fila {
  etiqueta: string
  valor: number
}

interface Props {
  mes: string
  /** 0 = todo el mes. */
  semana: number
  semanas: string[]
  alCambiarSemana: (semana: number) => void
  porFecha: { etiqueta: string; ingresos: number; egresos: number }[]
  planes: Fila[]
  notaPlanes: string
  porDia: Fila[]
  porHora: Fila[]
}

function DetalleMes({ mes, semana, semanas, alCambiarSemana, porFecha, planes, notaPlanes, porDia, porHora }: Props) {
  const suma = (campo: 'ingresos' | 'egresos') => porFecha.reduce((total, d) => total + d[campo], 0)
  const simple = (titulo: string, columna: string, nombre: string, filas: Fila[]) => (
    <Barras
      titulo={titulo}
      columna={columna}
      alto="h-28"
      etiquetas={filas.map((f) => f.etiqueta)}
      series={[{ nombre, color: 'bg-rojo', valores: filas.map((f) => f.valor) }]}
    />
  )

  return (
    <section aria-label={`Detalle de ${mes}`} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-extrabold">{mes}</h2>
        <Pestanas nombre="Semana" opciones={['Todo el mes', ...semanas]} activa={semana} alCambiar={alCambiarSemana} />
      </div>
      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <div className="flex min-w-0 flex-col gap-2">
          <Barras
            titulo="Ingresos y egresos por día"
            columna="Día"
            alto="h-64 sm:h-96"
            etiquetas={porFecha.map((d) => d.etiqueta)}
            formato={millones}
            series={[
              { nombre: 'Ingresos', color: 'bg-rojo', valores: porFecha.map((d) => d.ingresos) },
              { nombre: 'Egresos', color: 'bg-gris', valores: porFecha.map((d) => d.egresos) },
            ]}
          />
          <p className="px-2 text-gris">
            Ingresos <strong className="text-tinta">{pesos(suma('ingresos'))}</strong> · Egresos{' '}
            <strong className="text-tinta">{pesos(suma('egresos'))}</strong> · Ganancia{' '}
            <strong className="text-tinta">{pesos(suma('ingresos') - suma('egresos'))}</strong>
          </p>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          {simple('Clientes por plan', 'Plan', 'Clientes', planes)}
          <p className="px-2 text-sm text-gris">{notaPlanes}</p>
          {simple('Asistencia por día', 'Día', 'Ingresos', porDia)}
        </div>
      </div>
      {simple('Asistencia por hora', 'Hora', 'Ingresos', porHora)}
    </section>
  )
}

export default DetalleMes
