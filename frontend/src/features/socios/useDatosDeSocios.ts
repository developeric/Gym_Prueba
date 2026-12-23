import { useEffect, useState } from 'react'
import type { Usuario } from '../sesion/useSesion'
import { cargarSocios, vaciarSocios } from './almacen'
import { cargarPagos, vaciarPagos } from './pagos'

/** Trae socios y pagos al entrar y al volver a la ventana; al salir los borra de la memoria. */
export function useDatosDeSocios(rol: Usuario['rol']) {
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'error'>('cargando')
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let vigente = true
    const profesor = rol === 'profesor'
    const traer = () => Promise.all([cargarSocios(profesor), profesor ? undefined : cargarPagos()])
    traer().then(
      () => vigente && setEstado('listo'),
      () => vigente && setEstado('error'),
    )
    // Otra PC pudo cargar cambios. Si falla, quedan los datos que había.
    const alVolver = () => void traer().catch(() => {})
    window.addEventListener('focus', alVolver)
    return () => {
      vigente = false
      window.removeEventListener('focus', alVolver)
      vaciarSocios()
      vaciarPagos()
    }
  }, [rol, intento])

  const reintentar = () => {
    setEstado('cargando')
    setIntento((n) => n + 1)
  }

  return { estado, reintentar }
}
