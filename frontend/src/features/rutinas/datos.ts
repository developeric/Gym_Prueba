export const grupos = ['Pecho', 'Espalda', 'Hombros', 'Brazos', 'Abdomen', 'Glúteos', 'Piernas'] as const
export type Grupo = (typeof grupos)[number]

export interface Ejercicio {
  id: string
  nombre: string
  grupo: Grupo
  series: number
  repeticiones: number
  /** En kg; 0 = sin peso. */
  peso: number
}

/** Ejercicios por número de socio y, dentro, por día (0 = lunes). */
export type Rutinas = Record<string, Record<string, Ejercicio[]>>

export const sugeridos: [string, Grupo][] = [
  ['Press de banca', 'Pecho'], ['Press inclinado', 'Pecho'], ['Aperturas', 'Pecho'],
  ['Remo con barra', 'Espalda'], ['Jalón al pecho', 'Espalda'], ['Dominadas', 'Espalda'],
  ['Press militar', 'Hombros'], ['Elevaciones laterales', 'Hombros'],
  ['Curl de bíceps', 'Brazos'], ['Extensión de tríceps', 'Brazos'],
  ['Plancha', 'Abdomen'], ['Abdominales', 'Abdomen'],
  ['Hip thrust', 'Glúteos'], ['Peso muerto rumano', 'Glúteos'],
  ['Sentadilla', 'Piernas'], ['Prensa', 'Piernas'], ['Estocadas', 'Piernas'],
]
