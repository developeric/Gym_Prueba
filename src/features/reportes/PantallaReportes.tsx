import { useState } from 'react'
import { boton } from '../../components/estilos'
import { conTransicion } from '../../lib/animaciones'
import { aTexto, hoy } from '../../lib/fechas'
import { pesos } from '../../lib/formato'
import { useIngresos } from '../asistencia/almacen'
import { useLineas } from '../caja/almacen'
import { useSocios, useTodosLosSocios } from '../socios/almacen'
import { estadoDe } from '../socios/cuotas'
import { planes } from '../socios/tipos'
import Barras from './Barras'
import { asistencia, porFecha, semanasDe, totales, ultimosMeses } from './calculos'
import { historial, planesAnteriores, type Visita } from './datos'
import DetalleMes from './DetalleMes'
import { exportarReporte } from './excel'
import { millones } from './millones'

const EN_CURSO = 5

function PantallaReportes() {
  const [error, setError] = useState(false)
  const [elegido, setElegido] = useState(EN_CURSO)
  const [semana, setSemana] = useState(0)
  const registradas = useLineas()
  const socios = useSocios()
  const todos = useTodosLosSocios()
  const ingresos = useIngresos()

  const lineas = [...registradas, ...historial.lineas].sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`))
  const meses = ultimosMeses().map((m) => ({ ...m, ...totales(lineas.filter((l) => l.fecha.startsWith(m.clave))) }))
  const actual = meses[EN_CURSO]
  const ganancia = actual.ingresos - actual.egresos

  const mes = meses[elegido]
  // En el mes en curso solo se muestran las semanas que ya empezaron.
  const hastaHoy = elegido === EN_CURSO ? Number(hoy().slice(8)) : 31
  const semanas = semanasDe(mes.clave)
    .filter((s) => s.desde <= hastaHoy)
    .map((s) => ({ desde: s.desde, hasta: Math.min(s.hasta, hastaHoy) }))
    // Un domingo suelto sin movimientos no cuenta como semana.
    .filter((s) => porFecha(lineas, mes.clave, s.desde, s.hasta).length > 0)
  const tramo = semana === 0 ? { desde: 1, hasta: semanas[semanas.length - 1].hasta } : semanas[semana - 1]
  const enTramo = (fecha: string) => {
    const dia = Number(fecha.slice(8))
    return fecha.startsWith(mes.clave) && dia >= tramo.desde && dia <= tramo.hasta
  }

  const visitas: Visita[] = [
    ...historial.visitas,
    ...ingresos.map((i) => ({ fecha: aTexto(new Date(i.momento)), hora: new Date(i.momento).getHours() })),
  ].filter((v) => enTramo(v.fecha))
  const { porDia, porHora } = asistencia(visitas)
  const porPlan = planes.map((p, i) => ({
    etiqueta: p,
    valor: elegido === EN_CURSO ? socios.filter((s) => s.plan === p).length : planesAnteriores[elegido][i],
  }))
  const altas = todos.filter((s) => s.alta?.startsWith(mes.clave)).length
  const vencidos = socios.filter((s) => estadoDe(s) === 'Vencida').length
  const nombreTramo = semana === 0 ? mes.largo : `${mes.largo} · días ${tramo.desde} a ${tramo.hasta}`

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-superficie px-6 py-5">
        <div>
          <h2 className="text-gris">Ganancia de {actual.largo.toLowerCase()}</h2>
          <p className={`text-4xl font-extrabold sm:text-6xl ${ganancia < 0 ? 'text-alerta' : ''}`}>{pesos(ganancia)}</p>
          <p className="text-gris">
            Ingresos {pesos(actual.ingresos)} · Egresos {pesos(actual.egresos)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(false)
            exportarReporte({
              lineas,
              meses: meses.map((m) => ({ mes: m.largo, ingresos: m.ingresos, egresos: m.egresos })),
              tramo: nombreTramo,
              planes: porPlan,
              porDia,
              porHora,
            }).catch(() => setError(true))
          }}
          className={boton}
        >
          Exportar Excel
        </button>
      </section>
      {error && (
        <p role="alert" className="text-alerta">
          No se pudo crear el archivo Excel.
        </p>
      )}

      <Barras
        titulo="Ingresos y egresos por mes · toca un mes"
        columna="Mes"
        etiquetas={meses.map((m) => m.corto)}
        formato={millones}
        elegida={elegido}
        alElegir={(i) =>
          conTransicion(() => {
            setElegido(i)
            setSemana(0)
          })
        }
        series={[
          { nombre: 'Ingresos', color: 'bg-rojo', valores: meses.map((m) => m.ingresos) },
          { nombre: 'Egresos', color: 'bg-gris', valores: meses.map((m) => m.egresos) },
        ]}
      />

      <DetalleMes
        mes={mes.largo}
        semana={semana}
        semanas={semanas.map((s, i) => `Semana ${i + 1} (${s.desde === s.hasta ? s.desde : `${s.desde}–${s.hasta}`})`)}
        alCambiarSemana={(s) => conTransicion(() => setSemana(s))}
        porFecha={porFecha(lineas, mes.clave, tramo.desde, tramo.hasta)}
        planes={porPlan}
        notaPlanes={
          elegido === EN_CURSO
            ? `Clientes actuales. Altas del mes: ${altas} · Cuotas vencidas: ${vencidos}`
            : 'Al cierre del mes (dato de ejemplo). No cambia con la semana.'
        }
        porDia={porDia}
        porHora={porHora}
      />

      <p className="text-sm text-gris">
        Los meses anteriores y la asistencia previa a hoy son datos de ejemplo. Los pagos sin medio u hora anotados figuran en efectivo, con una hora inventada.
      </p>
    </div>
  )
}

export default PantallaReportes
