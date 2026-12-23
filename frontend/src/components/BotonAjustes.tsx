import { useState } from 'react'
import { nombresDeRol, type Rol } from '../features/navegacion/menu'
import { enlace } from '../features/navegacion/useRuta'
import SeccionRespaldo from '../features/respaldo/SeccionRespaldo'
import { cerrarSesion } from '../features/sesion/sesion'
import type { Usuario } from '../features/sesion/useSesion'
import BotonAnimaciones from './BotonAnimaciones'
import BotonTema from './BotonTema'
import Dialogo from './Dialogo'
import { boton, campo } from './estilos'

/** El engranaje del encabezado: animaciones, modo y cierre de sesión. */
function BotonAjustes({ rol, usuario }: { rol: Rol; usuario: Usuario }) {
  const [abierto, setAbierto] = useState(false)
  const cerrar = () => setAbierto(false)

  return (
    <>
      <button
        type="button"
        aria-label="Ajustes"
        title="Ajustes"
        onClick={() => setAbierto(true)}
        className="grid cursor-pointer place-items-center rounded-xl border border-linea bg-superficie px-3 py-2 text-gris transition-colors hover:text-tinta"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 9a3 3 0 100 6 3 3 0 000-6zM10.3 3h3.4l.5 2.4 1.7 1 2.3-.8 1.700 3-1.800 1.600v2l1.800 1.600-1.700 3-2.300-.8-1.700 1-.5 2.400h-3.400l-.5-2.400-1.700-1-2.300.8-1.700-3 1.800-1.600v-2L4.100 8.600l1.700-3 2.300.8 1.700-1z" />
        </svg>
      </button>

      {abierto && (
        <Dialogo titulo="Ajustes" alCerrar={cerrar}>
          <div className="flex flex-col items-start gap-4">
            <p className="font-bold">
              {usuario.nombre} <span className="font-normal text-gris">· {nombresDeRol[usuario.rol]}</span>
            </p>
            {/* Provisorio: el dueño revisa cómo ve la app cada rol. */}
            {usuario.rol === 'dueno' && (
              <label className="flex w-full flex-col gap-1 text-sm text-gris">
                Ver como
                <select
                  value={rol}
                  onChange={(e) => {
                    window.location.hash = enlace(e.target.value as Rol)
                    cerrar()
                  }}
                  className={campo}
                >
                  {(Object.keys(nombresDeRol) as Rol[]).map((r) => (
                    <option key={r} value={r}>
                      {nombresDeRol[r]}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <BotonAnimaciones />
            <BotonTema conTexto />
            {rol === 'dueno' && <SeccionRespaldo />}
            <button type="button" onClick={() => void cerrarSesion()} className={boton}>
              Cerrar sesión
            </button>
            <button type="button" onClick={cerrar} className={`${boton} self-end`}>
              Listo
            </button>
          </div>
        </Dialogo>
      )}
    </>
  )
}

export default BotonAjustes
