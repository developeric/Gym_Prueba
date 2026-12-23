import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { hayAnimaciones } from '../../lib/animaciones'
import type { Grupo } from './datos'

type Vector = [number, number, number]

export interface Escena {
  resaltar: (activos: readonly Grupo[]) => void
  destruir: () => void
}

/** Figura simple armada con cápsulas. Los músculos se apoyan sobre el cuerpo gris. */
export function crearEscena(contenedor: HTMLElement): Escena {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.domElement.style.display = 'block'
  contenedor.appendChild(renderer.domElement)

  const escena = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const entorno = pmrem.fromScene(new RoomEnvironment(), 0.04)
  escena.environment = entorno.texture

  const nuevo = () => new THREE.MeshStandardMaterial({ color: 0x9a9da4, metalness: 0.35, roughness: 0.45 })
  const base = nuevo()
  const materiales = new Map<Grupo, THREE.MeshStandardMaterial>()
  const figura = new THREE.Group()
  escena.add(figura)

  /** Cápsula de un punto a otro; `plano` la aplasta de adelante hacia atrás. */
  const parte = (desde: Vector, hasta: Vector, radio: number, grupo?: Grupo, plano = 1) => {
    let material = base
    if (grupo) {
      material = materiales.get(grupo) ?? nuevo()
      materiales.set(grupo, material)
    }
    const a = new THREE.Vector3(...desde)
    const b = new THREE.Vector3(...hasta)
    const eje = b.clone().sub(a)
    const malla = new THREE.Mesh(new THREE.CapsuleGeometry(radio, eje.length(), 8, 24), material)
    malla.position.copy(a).add(b).multiplyScalar(0.5)
    malla.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), eje.normalize())
    malla.scale.z = plano
    figura.add(malla)
  }

  // Cuerpo
  parte([0, 2.62, 0], [0, 2.74, 0], 0.27)
  parte([0, 2.25, 0], [0, 2.4, 0], 0.12)
  parte([0, 1.25, 0], [0, 1.75, 0], 0.4, undefined, 0.6)
  parte([0, 0.55, 0], [0, 1.05, 0], 0.31, undefined, 0.65)
  parte([-0.18, 0.32, 0], [0.18, 0.32, 0], 0.27, undefined, 0.75)
  parte([-0.42, 1.95, 0], [0.42, 1.95, 0], 0.17, undefined, 0.8)
  for (const s of [-1, 1]) {
    parte([s * 0.66, 1.85, 0], [s * 0.82, 1.15, 0], 0.13)
    parte([s * 0.84, 1.05, 0], [s * 0.98, 0.35, 0.05], 0.1)
    parte([s * 0.25, 0.2, 0], [s * 0.3, -0.85, 0], 0.19)
    parte([s * 0.3, -1.0, 0], [s * 0.32, -2.05, 0], 0.13)
    parte([s * 0.32, -2.2, 0], [s * 0.33, -2.22, 0.25], 0.1)
    // Músculos
    parte([s * 0.08, 1.75, 0.2], [s * 0.34, 1.78, 0.18], 0.16, 'Pecho', 0.55)
    parte([s * 0.62, 1.96, 0], [s * 0.69, 1.78, 0], 0.19, 'Hombros')
    parte([s * 0.69, 1.7, 0.03], [s * 0.79, 1.3, 0.03], 0.15, 'Brazos')
    parte([s * 0.14, 1.85, -0.2], [s * 0.3, 1.25, -0.18], 0.17, 'Espalda', 0.45)
    for (const y of [1.3, 1.02, 0.74]) parte([s * 0.09, y, 0.19], [s * 0.13, y, 0.19], 0.11, 'Abdomen', 0.6)
    parte([s * 0.17, 0.33, -0.17], [s * 0.2, 0.22, -0.16], 0.21, 'Glúteos', 0.8)
    parte([s * 0.26, 0.05, 0.06], [s * 0.3, -0.75, 0.05], 0.18, 'Piernas')
    parte([s * 0.31, -1.1, -0.04], [s * 0.32, -1.6, -0.03], 0.15, 'Piernas')
  }
  figura.position.y = -0.3

  const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 50)
  camara.position.set(0, 0, 10.5)
  const controles = new OrbitControls(camara, renderer.domElement)
  controles.enableZoom = false
  controles.enablePan = false
  controles.minPolarAngle = controles.maxPolarAngle = Math.PI / 2
  controles.saveState()
  // Deslizar hacia arriba o abajo sigue moviendo la página.
  renderer.domElement.style.touchAction = 'pan-y'

  let giro = 0
  const alTeclear = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    giro += e.key === 'ArrowLeft' ? -0.4 : 0.4
  }
  contenedor.addEventListener('keydown', alTeclear)

  const ajustar = () => {
    const { clientWidth: ancho, clientHeight: alto } = contenedor
    if (!ancho || !alto) return
    renderer.setSize(ancho, alto)
    camara.aspect = ancho / alto
    camara.zoom = Math.min(1, camara.aspect / 0.55)
    camara.updateProjectionMatrix()
  }
  const observador = new ResizeObserver(ajustar)
  observador.observe(contenedor)
  ajustar()

  renderer.setAnimationLoop(() => {
    figura.rotation.y = hayAnimaciones() ? figura.rotation.y + (giro - figura.rotation.y) * 0.1 : giro
    controles.update()
    renderer.render(escena, camara)
  })

  return {
    resaltar(activos) {
      for (const [grupo, material] of materiales) material.color.set(activos.includes(grupo) ? 0xd51f3a : 0x9a9da4)
      // Si todo lo marcado está atrás, la figura se da vuelta.
      const atras = activos.length > 0 && activos.every((g) => g === 'Espalda' || g === 'Glúteos')
      giro = atras ? Math.PI : 0
      controles.reset()
    },
    destruir() {
      renderer.setAnimationLoop(null)
      observador.disconnect()
      contenedor.removeEventListener('keydown', alTeclear)
      controles.dispose()
      figura.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose()
      })
      for (const m of [base, ...materiales.values()]) m.dispose()
      entorno.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
