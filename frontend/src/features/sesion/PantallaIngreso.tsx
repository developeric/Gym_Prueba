import { lazy, Suspense, useState, type FormEvent } from 'react'
import BotonTema from '../../components/BotonTema'
import { botonRojo, campo } from '../../components/estilos'
import { ingresar } from './sesion'

const Mancuerna3D = lazy(() => import('../panel/Mancuerna3D'))

/** Pantalla partida: la mancuerna a un lado (arriba en el celular) y el ingreso al otro. */
function PantallaIngreso() {
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const datos = new FormData(e.currentTarget)
    setError('')
    setEnviando(true)
    const fallo = await ingresar(String(datos.get('dni')), String(datos.get('clave')))
    setEnviando(false)
    if (fallo) setError(fallo)
  }

  return (
    <main className="entrada grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      <div className="h-56 min-w-0 bg-linear-to-br from-superficie from-40% to-degradado p-4 sm:h-80 lg:h-auto lg:p-10">
        <Suspense fallback={null}>
          <Mancuerna3D />
        </Suspense>
      </div>
      <div className="relative grid content-start justify-items-center bg-superficie px-5 py-8 lg:content-center">
        <div className="absolute top-4 right-4">
          <BotonTema />
        </div>
        <form onSubmit={enviar} className="flex w-full max-w-sm flex-col gap-4">
          <div>
            <h1 className="text-3xl font-extrabold">Tu gimnasio</h1>
            <p className="text-gris">Ingresa con tu DNI y contraseña.</p>
          </div>
          <label className="flex flex-col gap-1 text-sm text-gris">
            DNI
            <input name="dni" required inputMode="numeric" autoComplete="username" pattern="[0-9. ]{6,11}" title="Solo números" className={campo} />
          </label>
          <label className="flex flex-col gap-1 text-sm text-gris">
            Contraseña
            <input name="clave" type="password" required autoComplete="current-password" className={campo} />
          </label>
          <p role="alert" className="min-h-6 font-bold text-alerta">
            {error}
          </p>
          <button type="submit" disabled={enviando} className={botonRojo}>
            {enviando ? 'Entrando…' : 'Entrar'}
          </button>
          <p className="text-sm text-gris">¿Olvidaste tu contraseña? Pídela en recepción.</p>
        </form>
      </div>
    </main>
  )
}

export default PantallaIngreso
