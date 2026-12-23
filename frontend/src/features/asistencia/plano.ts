// Distribución inventada de un gimnasio promedio, hasta tener la real.
export interface Zona {
  nombre: string
  detalle: string
  x: number
  y: number
  ancho: number
  alto: number
}

export const zonas: Zona[] = [
  { nombre: 'Cardio', detalle: '6 cintas', x: 20, y: 20, ancho: 250, alto: 110 },
  { nombre: 'Máquinas', detalle: '8 máquinas', x: 270, y: 20, ancho: 210, alto: 180 },
  { nombre: 'Sala de clases', detalle: '12 colchonetas', x: 480, y: 20, ancho: 140, alto: 180 },
  { nombre: 'Peso libre', detalle: '3 bancos y mancuernas', x: 20, y: 130, ancho: 250, alto: 180 },
  { nombre: 'Estiramiento', detalle: '3 colchonetas', x: 270, y: 200, ancho: 130, alto: 110 },
  { nombre: 'Recepción', detalle: 'Mostrador', x: 400, y: 200, ancho: 100, alto: 110 },
  { nombre: 'Vestuarios', detalle: '4 casilleros', x: 500, y: 200, ancho: 120, alto: 110 },
]
