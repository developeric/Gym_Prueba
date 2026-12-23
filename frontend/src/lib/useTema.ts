import { useEffect, useState } from 'react'
import { conTransicion } from './animaciones'

export type Tema = 'claro' | 'oscuro'

// La misma clave y lógica están en index.html, para pintar sin parpadeo.
const CLAVE = 'tema'
const consulta = '(prefers-color-scheme: dark)'

function temaGuardado(): Tema | null {
  try {
    const valor = localStorage.getItem(CLAVE)
    return valor === 'claro' || valor === 'oscuro' ? valor : null
  } catch {
    return null
  }
}

function temaDelSistema(): Tema {
  return window.matchMedia(consulta).matches ? 'oscuro' : 'claro'
}

/** Sigue el tema de Windows hasta que se elija uno; la elección queda guardada. */
export function useTema(): { tema: Tema; alternar: () => void } {
  const [elegido, setElegido] = useState(temaGuardado)
  const [sistema, setSistema] = useState(temaDelSistema)
  const tema = elegido ?? sistema

  useEffect(() => {
    const media = window.matchMedia(consulta)
    const alCambiar = () => setSistema(temaDelSistema())
    media.addEventListener('change', alCambiar)
    return () => media.removeEventListener('change', alCambiar)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.tema = tema
  }, [tema])

  const alternar = () => {
    const nuevo: Tema = tema === 'oscuro' ? 'claro' : 'oscuro'
    conTransicion(() => {
      // Se aplica aquí mismo para que la transición capture el modo nuevo.
      document.documentElement.dataset.tema = nuevo
      setElegido(nuevo)
    })
    try {
      localStorage.setItem(CLAVE, nuevo)
    } catch {
      // Sin almacenamiento, la elección dura hasta recargar.
    }
  }

  return { tema, alternar }
}
