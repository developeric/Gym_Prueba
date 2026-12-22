/** Se trabaja de lunes a sábado; el sábado solo a la tarde (desde las 12, a confirmar). */
export function horaActual(): string {
  return new Date().toTimeString().slice(0, 5)
}

export function avisoDeHorario(ahora = new Date()): string | null {
  if (ahora.getDay() === 0) return 'Hoy es domingo: el gimnasio no abre.'
  if (ahora.getDay() === 6 && ahora.getHours() < 12) return 'Los sábados se abre solo a la tarde.'
  return null
}
