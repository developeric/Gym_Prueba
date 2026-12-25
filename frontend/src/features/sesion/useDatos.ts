import { useEffect, useState } from 'react'
import { cargarIngresos, vaciarIngresos } from '../asistencia/almacen'
import { cargarAjustes, vaciarAjustes } from '../panel/ajustes'
import { cargarCaja, vaciarCaja } from '../caja/almacen'
import { cargarClases, vaciarClases } from '../clases/almacen'
import { cargarRutinas, vaciarRutinas } from '../rutinas/almacen'
import { cargarSocios, vaciarSocios } from '../socios/almacen'
import { cargarPagos, vaciarPagos } from '../socios/pagos'
import type { Usuario } from './useSesion'

/** Trae los datos al entrar, al volver a la ventana y cada minuto; al salir los borra de la memoria. */
export function useDatos(rol: Usuario['rol']) {
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'error'>('cargando')
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let vigente = true
    const profesor = rol === 'profesor'
    const traer = () => Promise.all([cargarSocios(profesor), cargarClases(), cargarRutinas(), ...(profesor ? [] : [cargarPagos(), cargarIngresos(), cargarCaja()]), ...(rol === 'dueno' ? [cargarAjustes()] : [])])
    traer().then(
      () => vigente && setEstado('listo'),
      () => vigente && setEstado('error'),
    )
    // Otra PC pudo cargar cambios. Si falla, quedan los datos que había.
    const alVolver = () => void traer().catch(() => {})
    window.addEventListener('focus', alVolver)
    const reloj = window.setInterval(() => document.visibilityState === 'visible' && alVolver(), 60_000)
    return () => {
      vigente = false
      window.removeEventListener('focus', alVolver)
      window.clearInterval(reloj)
      vaciarAjustes()
      vaciarSocios()
      vaciarPagos()
      vaciarIngresos()
      vaciarCaja()
      vaciarClases()
      vaciarRutinas()
    }
  }, [rol, intento])

  const reintentar = () => {
    setEstado('cargando')
    setIntento((n) => n + 1)
  }

  return { estado, reintentar }
}
