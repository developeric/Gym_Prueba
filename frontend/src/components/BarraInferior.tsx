import { menus, type Rol } from '../features/navegacion/menu'
import { enlace } from '../features/navegacion/useRuta'
import IconoSeccion from './IconoSeccion'

/** El menú en celular y tablet: al alcance del pulgar. */
function BarraInferior({ rol, activa }: { rol: Rol; activa: string }) {
  return (
    <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-10 flex border-t border-linea bg-menu px-1 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
      {menus[rol].map((s) => (
        <a
          key={s.id}
          href={enlace(rol, s.id)}
          aria-current={s.id === activa ? 'page' : undefined}
          className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-xs text-gris aria-[current=page]:font-bold aria-[current=page]:text-alerta"
        >
          <IconoSeccion nombre={s.icono} />
          <span className="max-w-full truncate">{s.corto ?? s.nombre}</span>
        </a>
      ))}
    </nav>
  )
}

export default BarraInferior
