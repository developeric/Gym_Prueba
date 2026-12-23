import type { Icono } from '../features/navegacion/menu'

const trazos: Record<Icono, string> = {
  inicio: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  socios: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zm-6 9c0-3.5 2.5-6 6-6s6 2.5 6 6M16 4.5a3.5 3.5 0 010 6.5M18 14.5c2 1 3 3 3 5.5',
  asistencia: 'M5 4h14v16H5zM8.5 12l2.5 2.5L16 9.5',
  clases: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  caja: 'M3 7h18v12H3zM3 11h18M15 15h3',
  cuota: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  rutina: 'M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12',
}

function IconoSeccion({ nombre }: { nombre: Icono }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={trazos[nombre]} />
    </svg>
  )
}

export default IconoSeccion
