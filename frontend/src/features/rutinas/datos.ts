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

function dia(prefijo: string, filas: [string, number, number, number][]): Ejercicio[] {
  return filas.map(([nombre, series, repeticiones, peso], i) => ({
    id: `${prefijo}-${i}`,
    nombre,
    grupo: sugeridos.find(([n]) => n === nombre)?.[1] ?? 'Pecho',
    series,
    repeticiones,
    peso,
  }))
}

// Rutinas de ejemplo.
const ejemplo = {
  '0': dia('lu', [['Press de banca', 4, 10, 40], ['Press inclinado', 3, 12, 14], ['Press militar', 4, 8, 25], ['Elevaciones laterales', 3, 15, 6]]),
  '2': dia('mi', [['Jalón al pecho', 4, 10, 35], ['Remo con barra', 4, 8, 30], ['Curl de bíceps', 3, 12, 10], ['Plancha', 3, 1, 0]]),
  '4': dia('vi', [['Sentadilla', 4, 10, 50], ['Prensa', 3, 12, 90], ['Hip thrust', 4, 10, 60], ['Estocadas', 3, 12, 12]]),
}

export const rutinasDeEjemplo: Rutinas = { '1': ejemplo, '6': ejemplo }
