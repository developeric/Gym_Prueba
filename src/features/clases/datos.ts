export interface Clase {
  id: string
  nombre: string
  profesor: string
  /** 0 = lunes … 5 = sábado */
  dia: number
  hora: string
}

export interface Inscripcion {
  claseId: string
  numero: number
  fecha: string
}

/** Sin inicio de sesión todavía: la vista de profesor y la de socio usan estos ejemplos. */
export const PROFESOR_DEMO = 'Ana Ruiz'
export const SOCIO_DEMO = 6

const semana: [string, string, string][] = [
  ['08:00', 'Funcional', 'Ana Ruiz'],
  ['10:00', 'Spinning', 'Nico Paz'],
  ['15:00', 'Funcional', 'Ana Ruiz'],
  ['18:00', 'Spinning', 'Nico Paz'],
  ['20:00', 'Cross', 'Vera Luna'],
]

// Horario de ejemplo. El sábado solo hay clases a la tarde.
export const clasesDeEjemplo: Clase[] = [0, 1, 2, 3, 4, 5].flatMap((dia) =>
  semana
    .filter(([hora]) => dia < 5 || hora === '15:00' || hora === '18:00')
    .map(([hora, nombre, profesor]) => ({ id: `${dia}-${hora}`, nombre, profesor, dia, hora })),
)
