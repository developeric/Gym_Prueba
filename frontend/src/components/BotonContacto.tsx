import { useEffect, useRef, useState } from 'react'

// Falta el enlace de la ubicación: se agrega acá cuando esté.
const medios = [
  { nombre: 'WhatsApp', enlace: 'https://wa.me/5493704875477', trazo: 'M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.4-2.1-1.5-2.5-2.5l1-1-1-2z' },
  { nombre: 'Instagram', enlace: 'https://www.instagram.com/eeriction/', trazo: 'M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM16.8 7.2h.01' },
]

function Trazo({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

function BotonContacto() {
  const [abierto, setAbierto] = useState(false)
  const caja = useRef<HTMLDivElement>(null)

  // Se cierra al tocar fuera, con Esc o al cambiar de pantalla.
  useEffect(() => {
    if (!abierto) return
    const cerrar = () => setAbierto(false)
    const alTocar = (e: PointerEvent) => {
      if (e.target instanceof Node && !caja.current?.contains(e.target)) cerrar()
    }
    const alTeclear = (e: KeyboardEvent) => e.key === 'Escape' && cerrar()
    document.addEventListener('pointerdown', alTocar)
    document.addEventListener('keydown', alTeclear)
    window.addEventListener('hashchange', cerrar)
    return () => {
      document.removeEventListener('pointerdown', alTocar)
      document.removeEventListener('keydown', alTeclear)
      window.removeEventListener('hashchange', cerrar)
    }
  }, [abierto])

  return (
    <div
      ref={caja}
      className="fixed right-4 bottom-24 z-10 lg:right-8 lg:bottom-7 flex flex-col items-end gap-3"
    >
      {abierto && (
        <ul id="contacto" className="entrada-filas flex flex-col items-end gap-2">
          {medios.map((m) => {
            const contenido = (
              <>
                <span className="text-rojo">
                  <Trazo d={m.trazo} />
                </span>
                {m.nombre}
              </>
            )
            return (
              <li key={m.nombre}>
                <a
                  href={m.enlace}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-full border border-linea bg-superficie px-5 py-3 font-bold shadow-lg hover:border-gris"
                >
                  {contenido}
                </a>
              </li>
            )
          })}
        </ul>
      )}
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls="contacto"
        aria-label={abierto ? 'Cerrar contacto' : 'Ver contacto del gimnasio'}
        onClick={() => setAbierto(!abierto)}
        className="group grid size-13 cursor-pointer lg:size-15 place-items-center rounded-full bg-rojo text-white shadow-lg shadow-rojo/30"
      >
        <span className="transition-transform duration-300 group-aria-expanded:rotate-45 [&>svg]:size-7">
          <Trazo d="M12 5v14M5 12h14" />
        </span>
      </button>
    </div>
  )
}

export default BotonContacto
