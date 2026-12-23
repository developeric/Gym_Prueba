import { boton, botonRojo } from '../../components/estilos'
import { cerrarSesion } from './sesion'

/** Cuando hay sesión pero no se puede abrir la app. */
function AvisoSesion({ fallo, alReintentar }: { fallo: boolean; alReintentar?: () => void }) {
  return (
    <main className="grid min-h-dvh content-center justify-items-center gap-4 px-5 text-center">
      <p role="alert">{fallo ? 'No se pudo conectar con el gimnasio. Revisa internet.' : 'Tu cuenta todavía no tiene acceso. Consulta en recepción.'}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {fallo && (
          <button type="button" onClick={alReintentar ?? (() => window.location.reload())} className={botonRojo}>
            Volver a probar
          </button>
        )}
        <button type="button" onClick={() => void cerrarSesion()} className={boton}>
          Cerrar sesión
        </button>
      </div>
    </main>
  )
}

export default AvisoSesion
