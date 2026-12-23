import type { Seccion } from '../features/navegacion/menu'
import IconoSeccion from './IconoSeccion'

function SeccionPendiente({ seccion }: { seccion: Seccion }) {
  return (
    <section className="grid min-h-96 place-items-center rounded-3xl bg-superficie p-8 text-center">
      <div className="flex max-w-md flex-col items-center gap-3">
        <span className="rounded-2xl bg-fondo p-4 text-alerta">
          <IconoSeccion nombre={seccion.icono} />
        </span>
        <h2 className="text-xl font-bold">Esta sección todavía no está construida</h2>
        <p className="text-gris">{seccion.descripcion}</p>
      </div>
    </section>
  )
}

export default SeccionPendiente
