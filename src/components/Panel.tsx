import type { ReactNode } from 'react'

function Panel({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-superficie p-4 sm:p-6">
      <h2 className="mb-2 text-lg font-bold">{titulo}</h2>
      {children}
    </section>
  )
}

export default Panel
