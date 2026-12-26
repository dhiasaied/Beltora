/**
 * Photo studio for the catalogue pictures. Opened with ?studio, used by scripts/thumbnails.mjs.
 * It renders the same models as the hall, so a picture always matches the 3D product.
 */
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { PRODUCTS } from './data/products.js'
import { getModel } from './models/index.js'

export function openStudio(size = 440) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setSize(size, size)
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 0.92
  renderer.shadowMap.enabled = true
  document.body.replaceChildren(renderer.domElement)
  const scene = new THREE.Scene()
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.6
  const key = new THREE.DirectionalLight('#fff4e2', 1.9)
  key.position.set(-3, 5, 4)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 })
  key.shadow.radius = 6
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.22 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(key, floor)
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 50)
  let held = null

  window.__studio = {
    list: PRODUCTS.map((p) => [p.id, p.colours.length]),
    shoot(id, n, type = 'image/webp') {
      if (held) scene.remove(held)
      const model = getModel(id, PRODUCTS.find((p) => p.id === id).colours[n][1])
      held = new THREE.Group()
      for (const m of model.meshes) { const mesh = new THREE.Mesh(m.geometry, m.material); mesh.castShadow = mesh.receiveShadow = true; held.add(mesh) }
      held.rotation.y = -0.45
      scene.add(held)
      const { x, y, z } = model.size
      const r = Math.max(Math.hypot(x, z) * 0.94, y * 1.12) / 2
      const d = (r / Math.sin(THREE.MathUtils.degToRad(12))) * 1.16
      camera.position.set(0, y / 2 + d * 0.3, d * 0.955)
      camera.lookAt(0, y / 2, 0)
      renderer.render(scene, camera)
      return renderer.domElement.toDataURL(type, 0.86)
    }
  }
}
