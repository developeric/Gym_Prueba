const moneda = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 })
const fecha = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })

export function pesos(valor: number): string {
  return `${valor < 0 ? '−' : ''}$${moneda.format(Math.abs(valor))}`
}

export function fechaDeHoy(): string {
  const texto = fecha.format(new Date())
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}
