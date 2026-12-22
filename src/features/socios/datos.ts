import { diasDesdeHoy, hoy, sumarMeses } from '../../lib/fechas'
import type { Plan, Socio } from './tipos'

// 40 socios inventados: se reemplazan por Supabase. [nombre, plan, días hasta el vencimiento]
const muestra: [string, Plan, number][] = [
  ['Lucía Ferreyra', '6 días', -6],
  ['Martín Ojeda', '3 días', -1],
  ['Sofía Quiroga', '6 días', 0],
  ['Diego Salas', '6 días', 3],
  ['Paula Benítez', 'Diario', 0],
  ['Tomás Vega', '6 días', 23],
  ['Carla Núñez', '3 días', 23],
  ['Iván Rojas', '6 días', 19],
  ['Julieta Ríos', '6 días', 28],
  ['Bruno Acosta', '6 días', -12],
  ['Camila Herrera', '6 días', 11],
  ['Nicolás Luna', '6 días', 2],
  ['Valentina Sosa', '3 días', 20],
  ['Mateo Giménez', '6 días', 17],
  ['Florencia Cabrera', '6 días', 9],
  ['Joaquín Paz', '6 días', -20],
  ['Agustina Medina', '6 días', 26],
  ['Facundo Ledesma', '6 días', 14],
  ['Milagros Castro', '3 días', 8],
  ['Ezequiel Moreno', '6 días', 21],
  ['Rocío Aguirre', '6 días', 5],
  ['Santiago Molina', '6 días', 30],
  ['Antonella Vera', 'Diario', -4],
  ['Lautaro Ibáñez', '6 días', -3],
  ['Micaela Ponce', '6 días', 12],
  ['Franco Navarro', '6 días', 24],
  ['Daniela Arias', '6 días', 16],
  ['Ramiro Campos', '3 días', 23],
  ['Abril Figueroa', '6 días', 8],
  ['Gonzalo Peralta', '6 días', 18],
  ['Brenda Carrizo', '6 días', 27],
  ['Emiliano Godoy', '6 días', 6],
  ['Candela Maldonado', '6 días', 22],
  ['Leandro Villalba', '6 días', -9],
  ['Josefina Bustos', '3 días', 22],
  ['Maximiliano Roldán', '6 días', 13],
  ['Victoria Correa', '6 días', 29],
  ['Sebastián Ortiz', '6 días', 15],
  ['Guadalupe Farías', 'Diario', -4],
  ['Andrés Coronel', '6 días', 20],
]

export const sociosDeEjemplo: Socio[] = muestra.map(([nombre, plan, dias], i) => {
  const vencimiento = diasDesdeHoy(dias)
  const inicioDelPeriodo = plan === 'Diario' ? vencimiento : sumarMeses(vencimiento, -1)
  return {
    numero: i + 1,
    nombre,
    telefono: `11 5555-${String(i + 1).padStart(4, '0')}`,
    plan,
    vencimiento,
    ultimoPago: inicioDelPeriodo < hoy() ? inicioDelPeriodo : hoy(),
  }
})
