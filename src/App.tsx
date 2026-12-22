import { useEffect } from 'react'
import PantallaAsistencia from './features/asistencia/PantallaAsistencia'
import SeccionClases from './features/clases/SeccionClases'
import MiRutina from './features/rutinas/MiRutina'
import SeccionCaja from './features/caja/SeccionCaja'
import AsistenciaClases from './features/asistencia/AsistenciaClases'
import MiCuota from './features/socios/MiCuota'
import BarraLateral from './components/BarraLateral'
import BotonAnimaciones from './components/BotonAnimaciones'
import BotonContacto from './components/BotonContacto'
import BotonTema from './components/BotonTema'
import SeccionPendiente from './components/SeccionPendiente'
import SelectorRol from './components/SelectorRol'
import InicioRol from './features/inicio/InicioRol'
import { useRuta } from './features/navegacion/useRuta'
import PanelDueno from './features/panel/PanelDueno'
import PantallaSocios from './features/socios/PantallaSocios'
import { fechaDeHoy } from './lib/formato'

function App() {
  const { rol, seccion } = useRuta()

  useEffect(() => {
    document.title = `${seccion.nombre} · Tu gimnasio`
    window.scrollTo(0, 0)
  }, [seccion])

  return (
    <div className="flex min-h-screen">
      <BarraLateral rol={rol} activa={seccion.id} />
      <main className="min-w-0 flex-1 px-9 pt-7 pb-28">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold">{seccion.nombre}</h1>
            <p className="text-gris">{fechaDeHoy()}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SelectorRol rol={rol} />
            <BotonAnimaciones />
            <BotonTema />
          </div>
        </header>
        <div key={`${rol}/${seccion.id}`} className="entrada">
          {seccion.id === 'socios' ? (
            <PantallaSocios />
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
      <BotonContacto />
    </div>
  )
}

export default App
