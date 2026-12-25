import { useEffect } from 'react'
import PantallaAsistencia from './features/asistencia/PantallaAsistencia'
import SeccionClases from './features/clases/SeccionClases'
import MiRutina from './features/rutinas/MiRutina'
import SeccionCaja from './features/caja/SeccionCaja'
import AsistenciaClases from './features/asistencia/AsistenciaClases'
import Autoservicio from './features/asistencia/Autoservicio'
import { ponerAutoservicio, useAutoservicio } from './features/asistencia/modoAutoservicio'
import MiCuota from './features/socios/MiCuota'
import BarraInferior from './components/BarraInferior'
import BotonAjustes from './components/BotonAjustes'
import BarraLateral from './components/BarraLateral'
import Cargando from './components/Cargando'
import BotonContacto from './components/BotonContacto'
import BotonTema from './components/BotonTema'
import SeccionPendiente from './components/SeccionPendiente'
import InicioRol from './features/inicio/InicioRol'
import { useRuta } from './features/navegacion/useRuta'
import PanelDueno from './features/panel/PanelDueno'
import AvisoSesion from './features/sesion/AvisoSesion'
import PantallaIngreso from './features/sesion/PantallaIngreso'
import { useDatos } from './features/sesion/useDatos'
import { useSesion, type Usuario } from './features/sesion/useSesion'
import { olvidarVistas, ver } from './features/sesion/verComo'
import PantallaSocios from './features/socios/PantallaSocios'
import { fechaDeHoy } from './lib/formato'

function App() {
  const sesion = useSesion()

  if (sesion.estado === 'cargando') return <Cargando className="min-h-dvh" />
  if (sesion.estado === 'afuera') return <PantallaIngreso />
  if (sesion.estado !== 'adentro') return <AvisoSesion fallo={sesion.estado === 'error'} />
  return <Gimnasio usuario={sesion.usuario} />
}

function Gimnasio({ usuario }: { usuario: Usuario }) {
  const { rol, seccion } = useRuta(usuario.rol)
  const datos = useDatos(usuario.rol)
  const autoservicio = useAutoservicio() && usuario.rol !== 'profesor'

  useEffect(() => {
    if (usuario.rol === 'profesor') ver({ propio: usuario.nombre })
    return olvidarVistas
  }, [usuario.rol, usuario.nombre])

  useEffect(() => {
    document.title = `${seccion.nombre} · Tu gimnasio`
    window.scrollTo(0, 0)
  }, [seccion])

  if (datos.estado === 'cargando') return <Cargando className="min-h-dvh" />
  if (datos.estado === 'error') return <AvisoSesion fallo alReintentar={datos.reintentar} />

  return (
    <div className="flex min-h-screen">
      <BarraLateral rol={rol} activa={seccion.id} />
      <main className="min-w-0 flex-1 px-4 pt-3 pb-44 sm:px-6 lg:pr-28 lg:pl-9 lg:pt-7 lg:pb-28">
        <header className="mb-4 flex items-start justify-between gap-3 lg:mb-6">
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold min-[360px]:text-2xl sm:text-3xl">{seccion.nombre}</h1>
            <p className="text-gris">{fechaDeHoy()}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <BotonAjustes rol={rol} usuario={usuario} />
            <BotonTema />
          </div>
        </header>
        <div key={`${rol}/${seccion.id}`} className="entrada">
          {seccion.id === 'socios' ? (
            <PantallaSocios rol={rol} />
          ) : seccion.id === 'asistencia' && rol !== 'profesor' ? (
            <PantallaAsistencia />
          ) : seccion.id === 'asistencia' ? (
            <AsistenciaClases />
          ) : seccion.id === 'cuota' ? (
            <MiCuota />
          ) : seccion.id === 'caja' ? (
            <SeccionCaja key={rol} rol={rol} />
          ) : seccion.id === 'clases' ? (
            <SeccionClases key={rol} rol={rol} />
          ) : seccion.id === 'rutina' ? (
            <MiRutina />
          ) : seccion.id !== 'inicio' ? (
            <SeccionPendiente seccion={seccion} />
          ) : rol === 'dueno' ? (
            <PanelDueno />
          ) : (
            <InicioRol rol={rol} />
          )}
        </div>
      </main>
      <BarraInferior rol={rol} activa={seccion.id} />
      <BotonContacto />
      {autoservicio && <Autoservicio alSalir={() => ponerAutoservicio(false)} />}
    </div>
  )
}

export default App
