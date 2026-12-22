import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { Socio } from '../socios/tipos'
import { registrarIngreso } from './almacen'
import { avisoDe, type Aviso } from './aviso'

const teclas = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Borrar', '0', 'OK']
const ESPERA = 5000
const textos: Record<Exclude<Aviso, null>, string> = {
  vencida: 'Tu cuota está vencida. Pasa por recepción.',
  'sin-pase': 'No tienes pase para hoy. Pasa por recepción.',
  'sin-dias': 'Ya usaste tus 3 días de esta semana. Pasa por recepción.',
}

interface Mensaje {
  titulo: string
  detalle: string
  alerta?: boolean
}

const inicial: Mensaje = { titulo: 'Hola, marca tu número', detalle: 'Y presiona OK para ingresar.' }

/** Pantalla completa para que cada socio registre su ingreso. */
function Autoservicio({ socios, alSalir }: { socios: Socio[]; alSalir: () => void }) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const [numero, setNumero] = useState('')
  const [mensaje, setMensaje] = useState(inicial)

  useEffect(() => {
    if (!dialogo.current?.open) dialogo.current?.showModal()
  }, [])

  useEffect(() => {
    if (mensaje === inicial) return
    const reloj = window.setTimeout(() => setMensaje(inicial), ESPERA)
    return () => window.clearTimeout(reloj)
  }, [mensaje])

  const confirmar = () => {
    if (!numero) return
    const socio = socios.find((s) => s.numero === Number(numero))
    setNumero('')
    if (!socio) {
      setMensaje({ titulo: 'No encontramos ese número', detalle: 'Revísalo o consulta en recepción.', alerta: true })
      return
    }
    const nuevo = registrarIngreso(socio.numero)
    const aviso = avisoDe(socio)
    // En una pantalla pública se muestra solo el primer nombre.
    setMensaje({
      titulo: `Hola, ${socio.nombre.split(' ')[0]}`,
      detalle: aviso ? textos[aviso] : nuevo ? 'Ingreso registrado. ¡Buen entrenamiento!' : 'Tu ingreso ya estaba registrado.',
      alerta: aviso !== null,
    })
  }

  const pulsar = (tecla: string) => {
    if (tecla === 'OK') return confirmar()
    setMensaje(inicial)
    setNumero((actual) => (tecla === 'Borrar' ? actual.slice(0, -1) : (actual + tecla).slice(0, 6)))
  }

  const alTeclear = (e: KeyboardEvent) => {
    if (/^\d$/.test(e.key)) pulsar(e.key)
    else if (e.key === 'Backspace') pulsar('Borrar')
    else if (e.key === 'Enter') pulsar('OK')
    else return
    // Evita que Enter active además el botón enfocado.
    e.preventDefault()
  }

  return (
    <dialog
      ref={dialogo}
      onClose={alSalir}
      onKeyDown={alTeclear}
      aria-label="Autoservicio de ingreso"
      className="dialogo m-0 h-dvh max-h-none w-screen max-w-none bg-fondo text-tinta"
    >
      <button type="button" onClick={alSalir} className="absolute top-4 right-4 sm:top-6 sm:right-8 cursor-pointer text-gris hover:text-tinta">
        Salir del autoservicio
      </button>
      <div className="grid min-h-full content-center items-center gap-8 px-5 py-14 md:grid-cols-2 lg:px-20">
        <div>
          <div role="status">
            <h2 className="text-4xl leading-tight lg:text-6xl font-extrabold">{mensaje.titulo}</h2>
            <p className={`mt-5 text-2xl ${mensaje.alerta ? 'font-bold text-alerta' : 'text-gris'}`}>{mensaje.detalle}</p>
          </div>
          <output aria-label="Número marcado" className="mt-5 block h-22 max-w-sm sm:mt-8 rounded-2xl border border-linea bg-superficie px-6 py-4 text-5xl">
            {numero}
          </output>
        </div>
        <div className="grid grid-cols-[repeat(3,minmax(0,7rem))] justify-center gap-3 sm:gap-4">
          {teclas.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => pulsar(t)}
              className={`h-18 cursor-pointer sm:h-22 rounded-2xl font-extrabold ${t === 'OK' ? 'bg-rojo text-3xl text-white' : 'bg-superficie'} ${t === 'Borrar' ? 'text-lg' : 'text-3xl'}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </dialog>
  )
}

export default Autoservicio
