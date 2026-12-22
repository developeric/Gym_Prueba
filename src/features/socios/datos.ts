import { diasDesdeHoy, hoy, sumarMeses } from '../../lib/fechas'
import { meses } from './cuotas'
import type { Plan, Socio } from './tipos'

// 40 socios inventados: se reemplazan por Supabase. [nombre, plan, días hasta el vencimiento]
const muestra: [string, Plan, number][] = [
  ['Lucía Ferreyra', 'Mensual', -6],
  ['Martín Ojeda', 'Trimestral', -1],
  ['Sofía Quiroga', 'Mensual', 0],
  ['Diego Salas', 'Mensual', 3],
  ['Paula Benítez', 'Anual', 365],
  ['Tomás Vega', 'Mensual', 23],
  ['Carla Núñez', 'Trimestral', 132],
  ['Iván Rojas', 'Mensual', 19],
  ['Julieta Ríos', 'Mensual', 28],
  ['Bruno Acosta', 'Mensual', -12],
  ['Camila Herrera', 'Mensual', 11],
  ['Nicolás Luna', 'Mensual', 2],
  ['Valentina Sosa', 'Trimestral', 45],
  ['Mateo Giménez', 'Mensual', 17],
  ['Florencia Cabrera', 'Mensual', 9],
  ['Joaquín Paz', 'Mensual', -20],
  ['Agustina Medina', 'Mensual', 26],
  ['Facundo Ledesma', 'Mensual', 14],
  ['Milagros Castro', 'Trimestral', 61],
  ['Ezequiel Moreno', 'Mensual', 21],
  ['Rocío Aguirre', 'Mensual', 5],
  ['Santiago Molina', 'Mensual', 30],
  ['Antonella Vera', 'Anual', 200],
  ['Lautaro Ibáñez', 'Mensual', -3],
  ['Micaela Ponce', 'Mensual', 12],
  ['Franco Navarro', 'Mensual', 24],
  ['Daniela Arias', 'Mensual', 16],
  ['Ramiro Campos', 'Trimestral', 48],
  ['Abril Figueroa', 'Mensual', 8],
  ['Gonzalo Peralta', 'Mensual', 18],
  ['Brenda Carrizo', 'Mensual', 27],
  ['Emiliano Godoy', 'Mensual', 6],
  ['Candela Maldonado', 'Mensual', 22],
  ['Leandro Villalba', 'Mensual', -9],
  ['Josefina Bustos', 'Trimestral', 75],
  ['Maximiliano Roldán', 'Mensual', 13],
  ['Victoria Correa', 'Mensual', 29],
  ['Sebastián Ortiz', 'Mensual', 15],
  ['Guadalupe Farías', 'Anual', 310],
  ['Andrés Coronel', 'Mensual', 20],
]

export const sociosDeEjemplo: Socio[] = muestra.map(([nombre, plan, dias], i) => {
  const vencimiento = diasDesdeHoy(dias)
  const inicioDelPeriodo = sumarMeses(vencimiento, -meses[plan])
  return {
    numero: i + 1,
    nombre,
    telefono: `11 5555-${String(i + 1).padStart(4, '0')}`,
    plan,
    vencimiento,
    ultimoPago: inicioDelPeriodo < hoy() ? inicioDelPeriodo : hoy(),
  }
})
