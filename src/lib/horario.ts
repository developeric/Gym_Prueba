/** Se trabaja de lunes a sábado; el sábado, de 13 a 22. */
export const SABADO = { abre: 13, cierra: 22 }

export function horaActual(): string {
  return new Date().toTimeString().slice(0, 5)
}

export function avisoDeHorario(ahora = new Date()): string | null {
  if (ahora.getDay() === 0) return 'Hoy es domingo: el gimnasio no abre.'
  if (ahora.getDay() === 6 && (ahora.getHours() < SABADO.abre || ahora.getHours() >= SABADO.cierra)) {
    return `Los sábados se abre de ${SABADO.abre} a ${SABADO.cierra}.`
  }
  return null
}
