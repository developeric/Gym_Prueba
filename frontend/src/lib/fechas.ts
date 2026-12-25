// Las fechas se guardan como texto "AAAA-MM-DD" en hora local.
const DIA = 86_400_000

export function aTexto(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${fecha.getFullYear()}-${mes}-${dia}`
}

export function hoy(): string {
  return aTexto(new Date())
}

export function diasDesdeHoy(dias: number): string {
  const fecha = new Date()
  fecha.setDate(fecha.getDate() + dias)
  return aTexto(fecha)
}

export function sumarDias(texto: string, dias: number): string {
  const [anio, mes, dia] = texto.split('-').map(Number)
  return aTexto(new Date(anio, mes - 1, dia + dias))
}

export function diasHasta(texto: string): number {
  return Math.round((Date.parse(texto) - Date.parse(hoy())) / DIA)
}

export function sumarMeses(texto: string, meses: number): string {
  const [anio, mes, dia] = texto.split('-').map(Number)
  const ultimo = new Date(anio, mes - 1 + meses + 1, 0).getDate()
  return aTexto(new Date(anio, mes - 1 + meses, Math.min(dia, ultimo)))
}

export function fechaCorta(texto: string): string {
  const [anio, mes, dia] = texto.split('-')
  return `${dia}/${mes}/${anio}`
}
