// The VTOL of the catalog in flight, in 3D: it climbs on four motors, changes over to its wing, cruises and lands again.
// The model comes from teaching/3d-library/scripts/vtol_glb.py. `live.t` is the time in the flight (data/partGuide.js: vtolAt).
import { vtolAt } from '@data/partGuide'
import { loadModel } from '../../DroneHardware/widgets/cadScenes.js'
import { printWeaves } from '../../DroneHardware/widgets/realParts.js'

const MODEL = '/models/vtol-cargo.glb'
const SIZE = 0.13 // the real aircraft is about 2 m wide; the stage works in small numbers
// where each propeller sits, in the model's own millimetres
const LIFT = [[380, -340, 1], [-390, -340, -1], [380, 340, -1], [-390, 340, 1]]
const LIFT_Z = 119.2
const CRUISE = [-440.4, 0, 20]
const CLIMB = 62
const STRIPES = 16
const GAP = 70

function arrow(THREE, colour, thick) {
  const material = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.5, emissive: colour, emissiveIntensity: 0.25 })
  const g = new THREE.Group()
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(thick, thick, 1, 20), material)
  const head = new THREE.Mesh(new THREE.ConeGeometry(thick * 2.6, thick * 5, 24), material)
  g.add(stem, head)
  return { g, long(v) { g.visible = v > 3; stem.scale.y = v; stem.position.y = v / 2; head.position.y = v + thick * 2.5 } }
}

export function createVtol({ THREE, scene }) {
  const plane = new THREE.Group()
  const model = new THREE.Group() // forwards is +x, up is +y
  model.rotation.x = -Math.PI / 2
  model.scale.setScalar(SIZE)
  plane.add(model)
  scene.add(plane)

  const css = getComputedStyle(document.documentElement)
  const colour = (name) => new THREE.Color(css.getPropertyValue(name).trim())
  const lifts = LIFT.map(([x, y]) => { const a = arrow(THREE, colour('--art-orange'), 1.5); a.g.position.set(x * SIZE, LIFT_Z * SIZE + 4, -y * SIZE); plane.add(a.g); return a })
  const wings = [-1, 1].flatMap((side) => [70, 105].map((z) => { const a = arrow(THREE, colour('--art-air'), 1.5); a.g.position.set(6, 14, side * z); plane.add(a.g); return a }))
  const push = arrow(THREE, colour('--art-green'), 1.7)
  push.g.rotation.z = -Math.PI / 2
  push.g.position.set(82, 6, 0)
  plane.add(push.g)

  // stripes on the ground, so it is easy to see that it moves
  const paint = new THREE.MeshStandardMaterial({ color: 0x9fb0c4, roughness: 0.9 })
  const stripes = new THREE.Group()
  for (let i = 0; i < STRIPES; i += 1) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(34, 5), paint)
    s.rotation.x = -Math.PI / 2
    s.position.set((i - STRIPES / 2) * GAP, 0.15, 0)
    s.receiveShadow = true
    stripes.add(s)
  }
  scene.add(stripes)

  const blurred = new THREE.MeshBasicMaterial({ color: 0x2a313b, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
  const blurOf = () => blurred.clone()
  const spin = [] // { hub, disc, dir, cruise }
  let stand = 0
  let gone = false
  let ran = 0

  loadModel(MODEL).then((parts) => {
    if (gone) return
    printWeaves(THREE, parts)
    const named = Object.fromEntries(parts.children.map((p) => [p.name, p]))
    model.add(named.Airframe, named.Cargo)
    const seat = (part, at, dir, cruise, radius) => {
      const hub = new THREE.Group()
      hub.position.set(...at)
      if (cruise) hub.rotation.y = Math.PI / 2
      const disc = new THREE.Mesh(new THREE.CircleGeometry(radius, 48), blurOf())
      hub.add(part, disc)
      model.add(hub)
      spin.push({ part, disc, dir, cruise })
    }
    const lifters = Object.entries(named).filter(([n]) => n.startsWith('Lift propeller'))
    for (const [name, part] of lifters) {
      const i = LIFT.findIndex(([x, y]) => (x > 0) === name.includes('front') && (y > 0) === name.includes('left'))
      part.rotation.z = 0
      seat(part, [LIFT[i][0], LIFT[i][1], LIFT_Z], LIFT[i][2], false, 203)
    }
    seat(named['Cruise propeller'], CRUISE, 1, true, 165)
    model.traverse((o) => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true } })
    // stand on the skids
    const box = new THREE.Box3().setFromObject(named.Airframe)
    stand = -box.min.y + plane.position.y
  }).catch((problem) => { if (!gone) console.error('3D VTOL:', problem) })

  return {
    update(live, seconds, dt) {
      const s = vtolAt(live?.t ?? 0)
      const still = live?.paused
      ran += still ? 0 : dt
      plane.position.y = stand + s.height * CLIMB + (still ? 0 : Math.sin(ran * 1.7) * 0.8 * s.height)
      plane.rotation.z = s.push * (1 - s.wing) * 0.05 // the nose comes up a little while it speeds up
      lifts.forEach((a) => a.long(s.lift * 34))
      wings.forEach((a) => a.long(s.wing * 30))
      push.long(s.push * 34)
      for (const p of spin) {
        const power = p.cruise ? s.push : s.lift
        if (!still && power > 0.02) p.part.rotation.z += p.dir * dt * (6 + 22 * Math.sqrt(power))
        // a lift propeller that rests lies along the wind
        else if (!p.cruise && !still) p.part.rotation.z += (Math.round(p.part.rotation.z / Math.PI) * Math.PI - p.part.rotation.z) * Math.min(1, dt * 4)
        p.disc.material.opacity = Math.min(0.16, power * 0.22)
      }
      if (!still) stripes.position.x = (stripes.position.x - s.speed * dt * 210) % GAP
    },
    dispose() { gone = true },
  }
}
