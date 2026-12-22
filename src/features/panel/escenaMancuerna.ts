import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { hayAnimaciones } from '../../lib/animaciones'

/** Cilindro con bordes redondeados, acostado sobre el eje X. */
function disco(radio: number, ancho: number, material: THREE.Material, x: number): THREE.Mesh {
  const borde = Math.min(ancho, radio) * 0.3
  const medio = ancho / 2
  const perfil = [new THREE.Vector2(0.001, -medio)]
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2)
    perfil.push(new THREE.Vector2(radio - borde + Math.sin(a) * borde, -medio + borde - Math.cos(a) * borde))
  }
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2)
    perfil.push(new THREE.Vector2(radio - borde + Math.cos(a) * borde, medio - borde + Math.sin(a) * borde))
  }
  perfil.push(new THREE.Vector2(0.001, medio))
  const malla = new THREE.Mesh(new THREE.LatheGeometry(perfil, 64), material)
  malla.rotation.z = -Math.PI / 2
  malla.position.x = x
  return malla
}

function crearMancuerna(acero: THREE.Material, rojo: THREE.Material, goma: THREE.Material): THREE.Group {
  const grupo = new THREE.Group()
  grupo.add(disco(0.17, 4.6, acero, 0))
  for (const lado of [-1, 1]) {
    grupo.add(
      disco(0.3, 0.16, acero, lado * 1.02),
      disco(1.15, 0.46, rojo, lado * 1.36),
      disco(0.92, 0.4, goma, lado * 1.82),
      disco(0.3, 0.2, acero, lado * 2.15),
    )
  }
  return grupo
}

/** Monta la escena en el contenedor y devuelve la función que la desmonta. */
export function crearEscena(contenedor: HTMLElement): () => void {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.domElement.style.display = 'block'
  contenedor.appendChild(renderer.domElement)

  const escena = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const entorno = pmrem.fromScene(new RoomEnvironment(), 0.04)
  escena.environment = entorno.texture

  const acero = new THREE.MeshStandardMaterial({ color: 0xc9ccd1, metalness: 1, roughness: 0.28 })
  const rojo = new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.25, roughness: 0.35 })
  const goma = new THREE.MeshStandardMaterial({ color: 0x222327, metalness: 0.1, roughness: 0.55 })
  const mancuerna = crearMancuerna(acero, rojo, goma)
  mancuerna.rotation.set(0, -0.5, -0.14)
  escena.add(mancuerna)

  const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 50)
  camara.position.set(0, 1.6, 9.2)

  const controles = new OrbitControls(camara, renderer.domElement)
  controles.enableZoom = false
  controles.enablePan = false
  controles.autoRotateSpeed = 0.8

  const alTeclear = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    mancuerna.rotation.y += e.key === 'ArrowLeft' ? -0.2 : 0.2
  }
  contenedor.addEventListener('keydown', alTeclear)

  const ajustar = () => {
    const { clientWidth: ancho, clientHeight: alto } = contenedor
    if (!ancho || !alto) return
    renderer.setSize(ancho, alto)
    camara.aspect = ancho / alto
    // En contenedores angostos se abre el campo para que no se corte la pieza.
    camara.zoom = Math.min(1, camara.aspect / 1.6)
    camara.updateProjectionMatrix()
  }
  const observador = new ResizeObserver(ajustar)
  observador.observe(contenedor)
  ajustar()

  renderer.setAnimationLoop(() => {
    controles.autoRotate = hayAnimaciones()
    controles.enableDamping = controles.autoRotate
    controles.update()
    renderer.render(escena, camara)
  })

  return () => {
    renderer.setAnimationLoop(null)
    observador.disconnect()
    contenedor.removeEventListener('keydown', alTeclear)
    controles.dispose()
    mancuerna.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose()
    })
    for (const m of [acero, rojo, goma]) m.dispose()
    entorno.dispose()
    pmrem.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}
