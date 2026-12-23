import { useEffect, useRef, type ReactNode } from 'react'

function Dialogo({ titulo, alCerrar, children }: { titulo: string; alCerrar: () => void; children: ReactNode }) {
  const dialogo = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!dialogo.current?.open) dialogo.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialogo}
      onClose={alCerrar}
      className="dialogo m-auto w-[calc(100%-1.5rem)] max-w-md rounded-3xl bg-modal [--color-campo:#fff] dark:[--color-campo:#08080a] p-5 sm:p-7 text-tinta backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <h2 className="mb-4 text-xl font-bold">{titulo}</h2>
      {children}
    </dialog>
  )
}

export default Dialogo
