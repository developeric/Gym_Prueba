import { useEffect, useRef, useState } from 'react'
import type { Grupo } from './datos'
import { crearEscena, type Escena } from './escenaCuerpo'

function Cuerpo3D({ activos }: { activos: readonly Grupo[] }) {
  const contenedor = useRef<HTMLDivElement>(null)
  const escena = useRef<Escena>(null)
  const [disponible] = useState(() => document.createElement('canvas').getContext('webgl2') !== null)
  const clave = activos.join(', ')

  useEffect(() => {
    if (!contenedor.current) return
    escena.current = crearEscena(contenedor.current)
    return () => escena.current?.destruir()
  }, [])

  useEffect(() => {
    escena.current?.resaltar(clave ? (clave.split(', ') as Grupo[]) : [])
  }, [clave])

  if (!disponible) return <p className="text-gris">Este equipo no puede mostrar la figura 3D.</p>

  return (
    <div
      ref={contenedor}
      role="img"
      tabIndex={0}
      aria-label={`Figura 3D. Músculos marcados: ${clave || 'ninguno'}. Arrastra o usa las flechas para girarla.`}
      className="h-96 min-w-0 xl:h-[32rem] cursor-grab active:cursor-grabbing"
    />
  )
}

export default Cuerpo3D
