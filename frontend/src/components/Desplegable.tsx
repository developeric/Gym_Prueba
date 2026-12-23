import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { campo } from './estilos'

interface Props<T> {
  etiqueta: string
  /** Para cuando el contexto ya dice qué se elige. */
  sinTitulo?: boolean
  opciones: readonly { valor: T; texto: string }[]
  valor: T | undefined
  alCambiar: (valor: T) => void
  /** Texto mientras no hay nada elegido. */
  indicacion?: string
  /** Para que el valor viaje con el formulario. */
  name?: string
  className?: string
}

/** Reemplaza al <select>, cuya lista abierta la dibuja el navegador y no se puede decorar. */
function Desplegable<T extends string | number>({ etiqueta, sinTitulo, opciones, valor, alCambiar, indicacion, name, className = '' }: Props<T>) {
  const id = useId()
  const boton = useRef<HTMLButtonElement>(null)
  const lista = useRef<HTMLUListElement>(null)
  const [abierto, setAbierto] = useState(false)
  const [activa, setActiva] = useState(0)
  /** La opción activa solo se oscurece al moverse por la lista, no al abrirla. */
  const [resaltar, setResaltar] = useState(false)
  const elegida = opciones.findIndex((o) => o.valor === valor)
  /** Espera a que termine la animación de salida para quitar la lista. */
  const salida = useRef<number>(undefined)

  const cerrar = useCallback(() => {
    setAbierto(false)
    window.clearTimeout(salida.current)
    salida.current = window.setTimeout(() => {
      if (lista.current?.matches(':popover-open')) lista.current.hidePopover()
    }, 200)
  }, [])

  useEffect(() => () => window.clearTimeout(salida.current), [])

  /** La lista va en la capa superior (no la recorta ningún diálogo): hay que ponerla junto al botón. */
  const ubicar = () => {
    const caja = boton.current?.getBoundingClientRect()
    const elemento = lista.current
    if (!caja || !elemento) return
    const abajo = window.innerHeight - caja.bottom - 12
    // Alto aproximado de la lista: solo se abre hacia arriba si abajo no entra.
    const necesita = Math.min(288, opciones.length * 50 + 14)
    const haciaArriba = abajo < necesita && caja.top - 12 > abajo
    Object.assign(elemento.style, {
      left: `${caja.left}px`,
      width: `${caja.width}px`,
      top: haciaArriba ? 'auto' : `${caja.bottom + 6}px`,
      bottom: haciaArriba ? `${window.innerHeight - caja.top + 6}px` : 'auto',
      maxHeight: `${Math.min(288, haciaArriba ? caja.top - 12 : abajo)}px`,
    })
  }

  const abrir = () => {
    window.clearTimeout(salida.current)
    setActiva(Math.max(0, elegida))
    setResaltar(false)
    ubicar()
    if (!lista.current?.matches(':popover-open')) lista.current?.showPopover()
    // Para que el teclado funcione también donde el clic no da el foco.
    boton.current?.focus()
    setAbierto(true)
  }

  const elegir = (indice: number) => {
    const opcion = opciones[indice]
    cerrar()
    if (opcion) alCambiar(opcion.valor)
  }

  useEffect(() => {
    if (!abierto) return
    const fuera = (e: Event) => !lista.current?.contains(e.target as Node) && !boton.current?.contains(e.target as Node)
    const alPulsar = (e: Event) => {
      if (fuera(e)) cerrar()
    }
    // Si se mueve la página, la lista quedaría separada del botón.
    const alMover = (e: Event) => {
      if (e.target !== lista.current) cerrar()
    }
    document.addEventListener('pointerdown', alPulsar, true)
    window.addEventListener('scroll', alMover, true)
    window.addEventListener('resize', alMover)
    return () => {
      document.removeEventListener('pointerdown', alPulsar, true)
      window.removeEventListener('scroll', alMover, true)
      window.removeEventListener('resize', alMover)
    }
  }, [abierto, cerrar])

  useEffect(() => {
    if (abierto) document.getElementById(`${id}-${activa}`)?.scrollIntoView({ block: 'nearest' })
  }, [abierto, activa, id])

  const alTeclear = (e: KeyboardEvent) => {
    const letra = e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey
    if (!abierto) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        abrir()
      }
      return
    }
    if (e.key === 'Tab') return cerrar()
    const destinos: Record<string, number> = {
      ArrowDown: Math.min(activa + 1, opciones.length - 1),
      ArrowUp: Math.max(activa - 1, 0),
      Home: 0,
      End: opciones.length - 1,
    }
    if (e.key in destinos || letra) setResaltar(true)
    if (e.key in destinos) setActiva(destinos[e.key])
    else if (letra) {
      // Salta a la siguiente opción que empieza con esa letra.
      const orden = opciones.map((_, i) => (activa + 1 + i) % opciones.length)
      const encontrada = orden.find((i) => opciones[i].texto.toLowerCase().startsWith(e.key.toLowerCase()))
      if (encontrada !== undefined) setActiva(encontrada)
    } else if (e.key === 'Enter' || e.key === ' ') elegir(activa)
    else if (e.key === 'Escape') cerrar()
    else return
    // Evita que Esc cierre además el diálogo, o que Enter envíe el formulario.
    e.preventDefault()
  }

  return (
    <div className={`flex min-w-0 flex-col gap-1 ${className}`}>
      <span id={`${id}-titulo`} className={sinTitulo ? 'sr-only' : 'text-sm text-gris'}>
        {etiqueta}
      </span>
      <button
        ref={boton}
        type="button"
        role="combobox"
        onClick={() => (abierto ? cerrar() : abrir())}
        onBlur={cerrar}
        aria-expanded={abierto}
        aria-controls={`${id}-lista`}
        aria-labelledby={`${id}-titulo`}
        aria-activedescendant={abierto ? `${id}-${activa}` : undefined}
        onKeyDown={alTeclear}
        className={`${campo} flex cursor-pointer items-center justify-between gap-3 text-left text-sm aria-expanded:border-rojo`}
      >
        <span className={`truncate ${elegida < 0 ? 'opacity-70' : ''}`}>{opciones[elegida]?.texto ?? indicacion}</span>
        <svg viewBox="0 0 24 24" className={`size-4 shrink-0 opacity-70 transition-transform ${abierto ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {name && <input type="hidden" name={name} value={valor ?? ''} />}
      <ul
        ref={lista}
        id={`${id}-lista`}
        role="listbox"
        aria-labelledby={`${id}-titulo`}
        popover="manual"
        data-abierto={abierto}
        // El foco se queda en el botón, también al arrastrar la barra de la lista.
        onMouseDown={(e) => e.preventDefault()}
        onPointerLeave={() => setResaltar(false)}
        className="lista-flotante inset-auto m-0 overflow-y-auto rounded-2xl border border-linea bg-superficie p-1.5 text-tinta shadow-xl"
      >
        {opciones.map((o, i) => (
          <li
            key={o.valor}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === elegida}
            onPointerMove={() => {
              setActiva(i)
              setResaltar(true)
            }}
            onClick={() => elegir(i)}
            className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 px-3 py-2.5 aria-selected:border-rojo aria-selected:font-bold ${resaltar && i === activa ? 'bg-resalte text-sobre-resalte' : ''} ${i === elegida ? '' : 'border-transparent'}`}
          >
            <span className="truncate">{o.texto}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Desplegable
