// Small things the hardware scenes share: woven carbon, a wire with current in it, and the soft shadow under an object.
export { label } from './label.js'

// a 2 × 2 twill, the weave of most drone frames: each bundle goes over two and under two, which gives the diagonal pattern
export function weaveTexture(THREE, repeat = [6, 2]) {
  const N = 8
  const P = 32 // pixels for one bundle of fibres
  const c = document.createElement('canvas')
  c.width = N * P
  c.height = N * P
  const g = c.getContext('2d')
  for (let i = 0; i < N; i += 1) {
    for (let j = 0; j < N; j += 1) {
      const along = (i + j) % 4 < 2
      const shade = along ? g.createLinearGradient(0, j * P, 0, (j + 1) * P) : g.createLinearGradient(i * P, 0, (i + 1) * P, 0)
      const [edge, middle] = along ? ['#2b2f36', '#5a626d'] : ['#17191d', '#31363d']
      shade.addColorStop(0, edge)
      shade.addColorStop(0.5, middle)
      shade.addColorStop(1, edge)
      g.fillStyle = shade
      g.fillRect(i * P, j * P, P, P)
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = THREE.RepeatWrapping
  t.wrapT = THREE.RepeatWrapping
  t.repeat.set(...repeat)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

// A path through the points. `bend` 0 gives smooth curves; a number gives straight runs with corners rounded by that much.
function pathOf(THREE, points, bend) {
  if (!bend) return new THREE.CatmullRomCurve3(points, false, 'centripetal')
  const path = new THREE.CurvePath()
  let from = points[0]
  for (let i = 1; i < points.length; i += 1) {
    const here = points[i]
    const next = points[i + 1]
    if (!next) { path.add(new THREE.LineCurve3(from, here)); break }
    const before = here.clone().add(from.clone().sub(here).setLength(bend))
    const after = here.clone().add(next.clone().sub(here).setLength(bend))
    path.add(new THREE.LineCurve3(from, before))
    path.add(new THREE.QuadraticBezierCurve3(before, here, after))
    from = after
  }
  return path
}

// A wire. Soft patches of light travel along it to show the current: move(mm) pushes them on, and a negative number sends them back.
const GAP = 30 // from one patch of light to the next
export function flowWire(THREE, scene, points, radius, color, { light = 0xffd98a, bend = 0 } = {}) {
  const curve = pathOf(THREE, points, bend)
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 1
  const g = c.getContext('2d')
  const fade = g.createLinearGradient(0, 0, 64, 0)
  fade.addColorStop(0, '#000')
  fade.addColorStop(0.55, '#000')
  fade.addColorStop(0.8, '#fff')
  fade.addColorStop(1, '#000')
  g.fillStyle = fade
  g.fillRect(0, 0, 64, 1)
  const patches = new THREE.CanvasTexture(c)
  patches.wrapS = THREE.RepeatWrapping
  patches.repeat.x = Math.max(1, Math.round(curve.getLength() / GAP))
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.45, emissive: light, emissiveMap: patches, emissiveIntensity: 0.85, transparent: true })
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, radius, 14, false), mat)
  scene.add(mesh)
  return {
    mesh,
    move(mm) { patches.offset.x = (patches.offset.x - mm / GAP) % 1 },
    light(amount) { mat.emissiveIntensity = 0.85 * amount },
    dim(yes) { mat.opacity = yes ? 0.3 : 1 },
    dispose() { scene.remove(mesh); mesh.geometry.dispose(); patches.dispose(); mat.dispose() },
  }
}

// a soft dark patch on the floor, so an object stands on something
export function groundShadow(THREE, scene, x, z, width, depth, y = 0.4) {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const g = c.getContext('2d')
  const soft = g.createRadialGradient(64, 64, 6, 64, 64, 64)
  soft.addColorStop(0, 'rgba(0, 0, 0, 0.62)')
  soft.addColorStop(0.55, 'rgba(0, 0, 0, 0.32)')
  soft.addColorStop(1, 'rgba(0, 0, 0, 0)')
  g.fillStyle = soft
  g.fillRect(0, 0, 128, 128)
  const map = new THREE.CanvasTexture(c)
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width * 1.35, depth * 1.35), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }))
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(x, y, z)
  scene.add(mesh)
  return { mesh, dispose() { map.dispose() } }
}
