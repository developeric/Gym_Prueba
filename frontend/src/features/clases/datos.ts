export interface Clase {
  id: string
  nombre: string
  profesor: string
  /** 0 = lunes … 5 = sábado */
  dia: number
  hora: string
  /** AAAA-MM-DD; una clase dada de baja no se muestra. */
  baja?: string
}

export interface Inscripcion {
  claseId: string
  numero: number
  fecha: string
}
