import { useEffect, useRef, useState } from 'react'
import { crearEscena } from './escenaMancuerna'

function hayWebGL(): boolean {
  return document.createElement('canvas').getContext('webgl2') !== null
}

function Mancuerna3D() {
  const contenedor = useRef<HTMLDivElement>(null)
  const [disponible] = useState(hayWebGL)

  useEffect(() => {
    if (contenedor.current) return crearEscena(contenedor.current)
  }, [])

  if (!disponible) {
    return <p className="self-center text-center text-gris">Este equipo no puede mostrar el modelo 3D.</p>
  }

  return (
    <div
      ref={contenedor}
      role="img"
      tabIndex={0}
      aria-label="Mancuerna en 3D. Arrastra o usa las flechas izquierda y derecha para girarla."
      className="h-full min-w-0 cursor-grab rounded-2xl active:cursor-grabbing"
    />
  )
}

export default Mancuerna3D
