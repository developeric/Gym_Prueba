import { menus, type Rol } from '../features/navegacion/menu'
import { enlace } from '../features/navegacion/useRuta'
import IconoSeccion from './IconoSeccion'

function BarraLateral({ rol, activa }: { rol: Rol; activa: string }) {
  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col lg:flex bg-menu px-4 py-8">
      <p className="px-3 pb-8 text-xl font-extrabold">Tu gimnasio</p>
      <nav aria-label="Principal" className="flex flex-col gap-1">
        {menus[rol].map((s) => (
          <a
            key={s.id}
            href={enlace(rol, s.id)}
            aria-current={s.id === activa ? 'page' : undefined}
            style={s.id === activa ? { viewTransitionName: 'menu-activo' } : undefined}
            className="flex items-center gap-3 rounded-xl px-3 py-3 font-medium text-gris transition-colors hover:bg-fondo hover:text-tinta aria-[current=page]:bg-rojo aria-[current=page]:font-bold aria-[current=page]:text-white"
          >
            <IconoSeccion nombre={s.icono} />
            {s.nombre}
          </a>
        ))}
      </nav>
      <p className="mt-auto px-3 text-sm text-gris">Socios y pagos reales; lo demás, de ejemplo</p>
    </aside>
  )
}

export default BarraLateral
