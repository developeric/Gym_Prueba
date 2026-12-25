import { useState } from 'react'
import Pestanas from '../../components/Pestanas'
import { boton, botonRojo } from '../../components/estilos'
import { conTransicion } from '../../lib/animaciones'
import { fechaCorta, hoy } from '../../lib/fechas'
import { diaDeHoy, dias, esDomingo, fechasDeLaSemana } from '../../lib/semana'
import type { Rol } from '../navegacion/menu'
import { useCuentaProfesor, useProfesorVisto, useSocioVisto } from '../sesion/verComo'
import { anotar, delDia, desanotar, textoAnotados, useClases, useInscripciones } from './almacen'
import type { Clase } from './datos'
import DialogoAnotados from './DialogoAnotados'
import FormularioClase from './FormularioClase'

type Abierto = { tipo: 'nueva' } | { tipo: 'editar'; clase: Clase } | { tipo: 'anotados'; clase: Clase } | null

function PantallaClases({ rol }: { rol: Rol }) {
  const [dia, setDia] = useState(diaDeHoy)
  const [abierto, setAbierto] = useState<Abierto>(null)
  const clases = delDia(useClases(), dia)
  const inscripciones = useInscripciones()
  const socio = useSocioVisto()
  const cuentaProfesor = useCuentaProfesor()
  const profesorVisto = useProfesorVisto()
  const [error, setError] = useState('')
  const fecha = fechasDeLaSemana()[dia]
  const pasado = fecha < hoy()
  const gestiona = rol === 'dueno' || rol === 'profesor'
  const cerrar = () => setAbierto(null)
  const pestanas = dias.map((d, i) => (!esDomingo() && i === diaDeHoy() ? 'Hoy' : d.slice(0, 3)))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <Pestanas enFila nombre="Día" opciones={pestanas} activa={dia} alCambiar={(i) => conTransicion(() => setDia(i))} />
      </div>
      <p className="text-gris">
        {dias[dia]} {fechaCorta(fecha)}
        {pasado ? ' · ya pasó' : ''}
        {rol === 'socio' && socio ? ` · ${socio.nombre}` : ''}
      </p>
      <p role="alert" className="font-bold text-alerta empty:hidden">
        {error}
      </p>

      <section key={dia} aria-label="Clases del día" className="rounded-2xl bg-superficie px-4 sm:px-6">
        {clases.length === 0 ? (
          <p className="py-6 text-gris">No hay clases este día.</p>
        ) : (
          <ul className="entrada-filas divide-y divide-linea">
            {clases.map((c) => {
              const anotados = inscripciones.filter((i) => i.claseId === c.id && i.fecha === fecha)
              const yo = anotados.some((i) => i.numero === socio?.numero)
              return (
                <li key={c.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4 sm:gap-x-6 sm:py-6">
                  <span className="w-20 text-2xl font-extrabold sm:w-32 sm:text-4xl">{c.hora}</span>
                  <span className="min-w-40 flex-1">
                    <span className="block text-xl font-bold">{c.nombre}</span>
                    <span className="text-gris">Prof. {c.profesor}</span>
                  </span>
                  {rol === 'socio' ? (
                    <>
                      {yo && <span className="font-bold">Estás anotado</span>}
                      <button
                        type="button"
                        disabled={pasado || !socio}
                        onClick={async () => {
                          if (!socio) return
                          setError((await (yo ? desanotar : anotar)(c.id, socio.numero, fecha)) ?? '')
                        }}
                        className={yo ? boton : botonRojo}
                      >
                        {yo ? 'Cancelar' : 'Anotarme'}
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-gris">{textoAnotados(anotados.length)}</span>
                      {rol === 'dueno' && (
                        <button type="button" onClick={() => setAbierto({ tipo: 'editar', clase: c })} className="-my-2 min-h-11 cursor-pointer px-3 text-sm text-gris hover:text-tinta">
                          Editar
                        </button>
                      )}
                      <button type="button" onClick={() => setAbierto({ tipo: 'anotados', clase: c })} className={rol === 'profesor' || pasado ? boton : botonRojo}>
                        {rol === 'profesor' || pasado ? 'Ver anotados' : 'Anotar cliente'}
                      </button>
                    </>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>
      {gestiona && (
        <button type="button" onClick={() => setAbierto({ tipo: 'nueva' })} className={`${botonRojo} self-start max-sm:self-stretch`}>
          Nueva clase
        </button>
      )}

      {(abierto?.tipo === 'nueva' || abierto?.tipo === 'editar') && (
        <FormularioClase
          clase={abierto.tipo === 'editar' ? abierto.clase : undefined}
          diaInicial={dia}
          // Un profesor crea clases a su nombre.
          profesorFijo={rol === 'profesor' ? profesorVisto : undefined}
          esSuCuenta={cuentaProfesor !== undefined}
          alCerrar={cerrar}
        />
      )}
      {abierto?.tipo === 'anotados' && <DialogoAnotados clase={abierto.clase} fecha={fecha} puedeAnotar={rol !== 'profesor' && !pasado} alCerrar={cerrar} />}
    </div>
  )
}

export default PantallaClases
