import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { registrarIngresoPorDni, type Resultado } from './almacen'
import type { Aviso } from './aviso'

const teclas = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Borrar', '0', 'OK']
const ESPERA = 5000
const textos: Record<Exclude<Aviso, null>, string> = {
  vencida: 'Tu cuota está vencida. Pasa por recepción.',
  'sin-pase': 'No tienes pase vigente. Pasa por recepción.',
  'sin-dias': 'Ya usaste tus 3 días de esta semana. Pasa por recepción.',
}

interface Mensaje {
  titulo: string
  detalle: string
  alerta?: boolean
}

const inicial: Mensaje = { titulo: 'Hola, marca tu DNI', detalle: 'Y presiona OK para ingresar.' }

function mensajeDe({ nombre, nuevo, registrado, aviso }: Resultado): Mensaje {
  // En una pantalla pública se muestra solo el primer nombre.
  const titulo = `Hola, ${nombre}`
  if (registrado === false && aviso) return { titulo, detalle: `${textos[aviso]} Tu ingreso no se registró.`, alerta: true }
  const detalle = aviso ? textos[aviso] : nuevo ? 'Ingreso registrado. ¡Buen entrenamiento!' : 'Tu ingreso ya estaba registrado.'
  return { titulo, detalle, alerta: aviso !== null }
}

/** Pantalla completa para que cada socio registre su ingreso con el DNI. */
function Autoservicio({ alSalir }: { alSalir: () => void }) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const [dni, setDni] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [mensaje, setMensaje] = useState(inicial)

  useEffect(() => {
    if (!dialogo.current?.open) dialogo.current?.showModal()
  }, [])

  useEffect(() => {
    if (mensaje === inicial) return
    const reloj = window.setTimeout(() => setMensaje(inicial), ESPERA)
    return () => window.clearTimeout(reloj)
  }, [mensaje])

  const confirmar = async () => {
    if (!dni || enviando) return
    setEnviando(true)
    setDni('')
    const respuesta = await registrarIngresoPorDni(dni)
    setEnviando(false)
    if ('error' in respuesta) setMensaje({ titulo: 'No se pudo registrar', detalle: 'Avisa en recepción.', alerta: true })
    else if (!respuesta.resultado) setMensaje({ titulo: 'No encontramos ese DNI', detalle: 'Revísalo o consulta en recepción.', alerta: true })
    else setMensaje(mensajeDe(respuesta.resultado))
  }

  const pulsar = (tecla: string) => {
    if (tecla === 'OK') return void confirmar()
    setMensaje(inicial)
    setDni((actual) => (tecla === 'Borrar' ? actual.slice(0, -1) : (actual + tecla).slice(0, 9)))
  }

  const alTeclear = (e: KeyboardEvent) => {
    if (/^\d$/.test(e.key)) pulsar(e.key)
    else if (e.key === 'Backspace') pulsar('Borrar')
    else if (e.key === 'Enter') pulsar('OK')
    // Esc no saca del autoservicio: se sale con el botón.
    else if (e.key !== 'Escape') return
    // Evita que Enter active además el botón enfocado.
    e.preventDefault()
  }

  return (
    <dialog
      ref={dialogo}
      onClose={alSalir}
      onCancel={(e) => e.preventDefault()}
      onKeyDown={alTeclear}
      aria-label="Autoservicio de ingreso"
      className="dialogo m-0 h-dvh max-h-none w-screen max-w-none bg-fondo text-tinta"
    >
      <button type="button" onClick={alSalir} className="absolute top-4 right-4 sm:top-6 sm:right-8 cursor-pointer text-gris hover:text-tinta">
        Salir del autoservicio
      </button>
      <div className="grid min-h-full content-center items-center gap-8 px-5 py-14 md:grid-cols-2 lg:px-20 max-md:[@media(max-height:760px)]:gap-4 max-md:[@media(max-height:760px)]:py-10">
        <div>
          <div role="status">
            <h2 className="text-4xl leading-tight lg:text-6xl font-extrabold max-md:[@media(max-height:760px)]:text-2xl">{mensaje.titulo}</h2>
            <p className={`mt-5 text-2xl max-md:[@media(max-height:760px)]:mt-2 max-md:[@media(max-height:760px)]:text-base ${mensaje.alerta ? 'font-bold text-alerta' : 'text-gris'}`}>{mensaje.detalle}</p>
          </div>
          <output aria-label="DNI marcado" className="mt-5 block h-22 max-w-sm sm:mt-8 rounded-2xl border border-linea bg-superficie px-6 py-4 text-5xl max-md:[@media(max-height:760px)]:mt-3 max-md:[@media(max-height:760px)]:h-14 max-md:[@media(max-height:760px)]:py-2 max-md:[@media(max-height:760px)]:text-3xl">
            {dni}
          </output>
        </div>
        <div className="grid grid-cols-[repeat(3,minmax(0,7rem))] justify-center gap-3 sm:gap-4">
          {teclas.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => pulsar(t)}
              className={`h-18 cursor-pointer sm:h-22 max-md:[@media(max-height:760px)]:h-13 rounded-2xl font-extrabold ${t === 'OK' ? 'bg-rojo text-3xl text-white' : 'bg-superficie'} ${t === 'Borrar' ? 'text-lg' : 'text-3xl'}`}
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
