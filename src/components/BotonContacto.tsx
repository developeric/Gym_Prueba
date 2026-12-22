import { useState } from 'react'

// Falta el enlace de la ubicación.
const medios: { nombre: string; trazo: string; enlace?: string }[] = [
  { nombre: 'WhatsApp', enlace: 'https://wa.me/5493704875477', trazo: 'M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.4-2.1-1.5-2.5-2.5l1-1-1-2z' },
  { nombre: 'Instagram', enlace: 'https://www.instagram.com/eeriction/', trazo: 'M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM16.8 7.2h.01' },
  { nombre: 'Ubicación', trazo: 'M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21zM12 7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z' },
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

  return (
    <div
      className="fixed right-4 bottom-24 z-10 lg:right-8 lg:bottom-7 flex flex-col items-end gap-3"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setAbierto(false)
      }}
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
            const clase = 'flex items-center gap-3 rounded-full border border-linea bg-superficie px-5 py-3 font-bold shadow-lg'
            return (
              <li key={m.nombre}>
                {m.enlace ? (
                  <a href={m.enlace} target="_blank" rel="noreferrer" className={`${clase} hover:border-gris`}>
                    {contenido}
                  </a>
                ) : (
                  <button type="button" aria-disabled="true" title="Todavía sin enlace" className={`${clase} cursor-default`}>
                    {contenido}
                  </button>
                )}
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
