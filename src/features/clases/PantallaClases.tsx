import { useState } from 'react'
import Dialogo from '../../components/Dialogo'
import Pestanas from '../../components/Pestanas'
import { boton, botonRojo } from '../../components/estilos'
import { conTransicion } from '../../lib/animaciones'
import { fechaCorta, hoy } from '../../lib/fechas'
import { diaDeHoy, dias, fechasDeLaSemana } from '../../lib/semana'
import type { Rol } from '../navegacion/menu'
import { useSocios } from '../socios/almacen'
import { anotar, delDia, desanotar, quitarClase, textoAnotados, useClases, useInscripciones } from './almacen'
import { SOCIO_DEMO, type Clase } from './datos'
import DialogoAnotados from './DialogoAnotados'
import FormularioClase from './FormularioClase'

type Abierto = { tipo: 'nueva' } | { tipo: 'anotados' | 'quitar'; clase: Clase } | null

function PantallaClases({ rol }: { rol: Rol }) {
  const [dia, setDia] = useState(diaDeHoy)
  const [abierto, setAbierto] = useState<Abierto>(null)
  const clases = delDia(useClases(), dia)
  const inscripciones = useInscripciones()
  const socio = useSocios().find((s) => s.numero === SOCIO_DEMO)
  const fecha = fechasDeLaSemana()[dia]
  const pasado = fecha < hoy()
  const gestiona = rol === 'dueno' || rol === 'profesor'
  const cerrar = () => setAbierto(null)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Pestanas nombre="Día" opciones={dias} activa={dia} alCambiar={(i) => conTransicion(() => setDia(i))} />
        {gestiona && (
          <button type="button" onClick={() => setAbierto({ tipo: 'nueva' })} className={botonRojo}>
            Nueva clase
          </button>
        )}
      </div>
      <p className="text-gris">
        {dias[dia]} {fechaCorta(fecha)}
        {pasado ? ' · ya pasó' : ''}
        {rol === 'socio' && socio ? ` · Ves la app como ${socio.nombre} (ejemplo)` : ''}
      </p>

      <section key={dia} aria-label="Clases del día" className="rounded-2xl bg-superficie px-6">
        {clases.length === 0 ? (
          <p className="py-6 text-gris">No hay clases este día.</p>
        ) : (
          <ul className="entrada-filas divide-y divide-linea">
            {clases.map((c) => {
              const anotados = inscripciones.filter((i) => i.claseId === c.id && i.fecha === fecha)
              const yo = anotados.some((i) => i.numero === SOCIO_DEMO)
              return (
                <li key={c.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-6">
                  <span className="w-32 text-4xl font-extrabold">{c.hora}</span>
                  <span className="min-w-40 flex-1">
                    <span className="block text-xl font-bold">{c.nombre}</span>
                    <span className="text-gris">Prof. {c.profesor}</span>
                  </span>
                  {rol === 'socio' ? (
                    <>
                      {yo && <span className="font-bold">Estás anotado</span>}
                      <button
                        type="button"
                        disabled={pasado}
                        onClick={() => (yo ? desanotar : anotar)(c.id, SOCIO_DEMO, fecha)}
                        className={yo ? boton : botonRojo}
                      >
                        {yo ? 'Cancelar' : 'Anotarme'}
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-gris">{textoAnotados(anotados.length)}</span>
                      <button type="button" onClick={() => setAbierto({ tipo: 'anotados', clase: c })} className={rol === 'profesor' || pasado ? boton : botonRojo}>
                        {rol === 'profesor' || pasado ? 'Ver anotados' : 'Anotar cliente'}
                      </button>
                      {gestiona && (
                        <button type="button" onClick={() => setAbierto({ tipo: 'quitar', clase: c })} className={boton}>
                          Quitar
                        </button>
                      )}
                    </>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {abierto?.tipo === 'nueva' && <FormularioClase diaInicial={dia} alCerrar={cerrar} />}
      {abierto?.tipo === 'anotados' && <DialogoAnotados clase={abierto.clase} fecha={fecha} puedeAnotar={rol !== 'profesor' && !pasado} alCerrar={cerrar} />}
      {abierto?.tipo === 'quitar' && (
        <Dialogo titulo="Quitar clase" alCerrar={cerrar}>
          <p className="mb-5">
            Se quitará {abierto.clase.nombre} de los {dias[abierto.clase.dia].toLowerCase()} a las {abierto.clase.hora}, todas las semanas, con sus anotados.
          </p>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={cerrar} className={boton}>
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                quitarClase(abierto.clase.id)
                cerrar()
              }}
              className={botonRojo}
            >
              Quitar clase
            </button>
          </div>
        </Dialogo>
      )}
    </div>
  )
}

export default PantallaClases
