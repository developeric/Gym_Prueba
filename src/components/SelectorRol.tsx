import { nombresDeRol, type Rol } from '../features/navegacion/menu'
import { enlace } from '../features/navegacion/useRuta'

/** Provisorio: se reemplaza por el inicio de sesión. */
function SelectorRol({ rol }: { rol: Rol }) {
  return (
    <nav aria-label="Ver como" className="flex rounded-xl bg-superficie p-1">
      {(Object.keys(nombresDeRol) as Rol[]).map((r) => (
        <a
          key={r}
          href={enlace(r)}
          aria-current={r === rol ? 'true' : undefined}
          style={r === rol ? { viewTransitionName: 'rol-activo' } : undefined}
          className="rounded-lg px-4 py-2 text-sm font-medium text-gris transition-colors hover:text-tinta aria-[current=true]:bg-tinta aria-[current=true]:text-superficie"
        >
          {nombresDeRol[r]}
        </a>
      ))}
    </nav>
  )
}

export default SelectorRol
