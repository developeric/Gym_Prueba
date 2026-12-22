export type Rol = 'dueno' | 'recepcion' | 'profesor' | 'socio'

export type Icono = 'inicio' | 'socios' | 'asistencia' | 'clases' | 'caja' | 'cuota' | 'rutina'

export interface Seccion {
  id: string
  nombre: string
  icono: Icono
  /** Qué se podrá hacer cuando el módulo esté construido. */
  descripcion: string
}

export const nombresDeRol: Record<Rol, string> = {
  dueno: 'Dueño',
  recepcion: 'Recepción',
  profesor: 'Profesor',
  socio: 'Socio',
}

export const menus: Record<Rol, Seccion[]> = {
  dueno: [
    { id: 'inicio', nombre: 'Panel general', icono: 'inicio', descripcion: '' },
    { id: 'socios', nombre: 'Socios y cuotas', icono: 'socios', descripcion: 'Altas, planes, pagos y vencimientos.' },
    { id: 'asistencia', nombre: 'Asistencia', icono: 'asistencia', descripcion: 'Registro de ingresos y plano del local en 3D.' },
    { id: 'clases', nombre: 'Clases y rutinas', icono: 'clases', descripcion: 'Turnos, profesores y rutinas con la figura 3D.' },
    { id: 'caja', nombre: 'Caja y reportes', icono: 'caja', descripcion: 'Ingresos, egresos y estadísticas.' },
  ],
  recepcion: [
    { id: 'inicio', nombre: 'Mostrador', icono: 'inicio', descripcion: '' },
    { id: 'socios', nombre: 'Socios y cuotas', icono: 'socios', descripcion: 'Altas, pagos y vencimientos.' },
    { id: 'asistencia', nombre: 'Asistencia', icono: 'asistencia', descripcion: 'Registro de ingresos.' },
    { id: 'clases', nombre: 'Clases', icono: 'clases', descripcion: 'Turnos del día y lugares libres.' },
    { id: 'caja', nombre: 'Caja del día', icono: 'caja', descripcion: 'Cobros y movimientos de hoy, sin reportes.' },
  ],
  profesor: [
    { id: 'inicio', nombre: 'Mi día', icono: 'inicio', descripcion: '' },
    { id: 'clases', nombre: 'Clases y rutinas', icono: 'clases', descripcion: 'Mis turnos y las rutinas de los socios.' },
    { id: 'asistencia', nombre: 'Asistencia', icono: 'asistencia', descripcion: 'Quién asistió a cada clase.' },
  ],
  socio: [
    { id: 'inicio', nombre: 'Inicio', icono: 'inicio', descripcion: '' },
    { id: 'cuota', nombre: 'Mi cuota', icono: 'cuota', descripcion: 'Plan, pagos y próximo vencimiento.' },
    { id: 'clases', nombre: 'Mis clases', icono: 'clases', descripcion: 'Turnos reservados y disponibles.' },
    { id: 'rutina', nombre: 'Mi rutina', icono: 'rutina', descripcion: 'Ejercicios con la figura 3D de músculos.' },
  ],
}
