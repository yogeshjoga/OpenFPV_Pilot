// The 3D of this lesson: the drone behind a radio whose sticks move, and the small flying field.
import { loadModel } from '../DroneHardware/widgets/cadScenes.js'
import { label } from '../DroneHardware/widgets/label.js'
import { createRealQuad } from '../DroneHardware/widgets/realQuad.js'
import { FIELD } from './flight.js'

const RADIO = '/models/radio-controller.glb' // 1 unit = 100 mm, y up, the top edge towards -z
const LEAN = 0.42 // a stick pushed all the way

function addRadio(THREE, scene, { at, scale, tip }) {
  const holder = new THREE.Group()
  holder.position.set(...at)
  holder.scale.setScalar(scale)
  holder.rotation.order = 'YXZ'
  holder.rotation.set(tip, -Math.PI / 2, 0) // the top edge points the way the drone faces, tipped up towards the viewer
  scene.add(holder)
  let sticks = []
  const x = new THREE.Vector3(1, 0, 0)
  const z = new THREE.Vector3(0, 0, 1)
  const a = new THREE.Quaternion()
  const b = new THREE.Quaternion()
  loadModel(RADIO).then((model) => {
    holder.add(model)
    sticks = ['stick', 'stick.002'].map((name) => {
      let node = null
      model.traverse((o) => { if (o.name === name || o.name === name.replace('.', '')) node ??= o })
      return node && { node, home: node.quaternion.clone() }
    })
  }).catch(() => {})
  // left and right are { side, up }, each -1 to 1
  return (left, right) => {
    ;[left, right].forEach((s, i) => {
      const it = sticks[i]
      if (it) it.node.quaternion.copy(a.setFromAxisAngle(x, -s.up * LEAN)).multiply(b.setFromAxisAngle(z, -s.side * LEAN)).multiply(it.home)
    })
  }
}

// nose along +x: nose down turns about -z, right side down turns about +x, right turn about -y
function pose(group, s) {
  group.rotation.order = 'YZX'
  group.rotation.set(s.roll, -s.heading, -s.pitch)
}

// state: { drone (from flight.js), sticks, offset: { x, y, z } }
export function createSticks({ THREE, scene }) {
  const quad = createRealQuad(THREE, { arm: 96 })
  scene.add(quad.group)
  const setSticks = addRadio(THREE, scene, { at: [-215, 0, 0], scale: 92, tip: 0.5 })
  const front = label(THREE, 'front')
  front.position.set(150, 62, 0)
  quad.group.add(front)
  return {
    update({ drone, sticks, offset }, _, dt) {
      quad.group.position.set(95 + offset.x, 70 + offset.y, offset.z)
      pose(quad.group, drone)
      quad.spinEach(dt, drone.motors.map((m) => 6 + 70 * m))
      setSticks({ side: sticks.yaw, up: sticks.throttle * 2 - 1 }, { side: sticks.roll, up: sticks.pitch })
    },
  }
}

const M = 100 // one metre of the field, in scene units. The drone is drawn larger than life so it can be seen

// state: { drone }
export function createField({ THREE, scene, camera, controls }) {
  const quad = createRealQuad(THREE, { arm: 52 })
  scene.add(quad.group)
  const line = (points, color, width = 1) => {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map((p) => new THREE.Vector3(...p))), new THREE.LineBasicMaterial({ color, linewidth: width }))
    scene.add(l)
    return l
  }
  const e = FIELD * M
  line([[-e, 1, -e], [e, 1, -e], [e, 1, e], [-e, 1, e], [-e, 1, -e]], 0x5ab0ff)
  const ring = (r, x, z, color) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r - 4, r, 48), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }))
    m.rotation.x = -Math.PI / 2
    m.position.set(x, 1, z)
    scene.add(m)
  }
  ring(42, 0, 0, 0xf2f4f7)
  ring(42, 2 * M, 0, 0xf08028)
  const goal = label(THREE, 'orange pad', { color: '#ffb26b' })
  goal.position.set(2 * M, 50, 0)
  scene.add(goal)
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(46, 32), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 1.4
  scene.add(shadow)
  const drop = line([[0, 0, 0], [0, 1, 0]], 0x8df0b4) // from the drone straight down, so its height can be judged
  const look = new THREE.Vector3()
  return {
    update({ drone }, _, dt) {
      quad.group.position.set(drone.x * M, drone.h * M + 14, drone.z * M)
      pose(quad.group, drone)
      quad.spinEach(dt, drone.motors.map((m) => 70 * m))
      shadow.position.x = drone.x * M
      shadow.position.z = drone.z * M
      drop.position.set(drone.x * M, 1, drone.z * M)
      drop.scale.y = Math.max(1, drone.h * M)
      look.copy(quad.group.position).multiplyScalar(0.7).sub(controls.target).multiplyScalar(1 - Math.exp(-dt * 3))
      controls.target.add(look)
      camera.position.add(look)
    },
  }
}
