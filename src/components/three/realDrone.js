// The realistic 5-inch drone with changeable parts, for the configurator and the piloting and tuning stages. It is made of the
// same models as every other lesson (DroneHardware/widgets/realParts.js) and gives a viewer the same handles as the drawn drone in
// droneModel.js, which stays as the picture to show if the files cannot be loaded.
// Drone-frame words as in droneModel.js: f = forward, r = right, u = up. The files have x = forward, y = left, z = up, in mm.
import * as THREE from 'three'
import { MODELS, ROTOR, loadModel } from '../../pages/DroneHardware/widgets/cadScenes.js'
import { loadQuad, mergeByMaterial, printOf } from '../../pages/DroneHardware/widgets/realParts.js'
import { MOTORS, v } from './droneModel.js'
import { HUB_PROFILE, makeBlade } from './propBlade.js'

const WHEEL = 120 / Math.SQRT2 // motor centres in the frame file
const MOTOR_Z = 5
const PROP_Z = 20 // height of the propeller above the foot of the motor
const CW = 0xff6a1a
const CCW = 0x2f86d6
const TO_DRONE = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)))
const PRINTED = new Set(['printed', 'standoff']) // the 3D printed pieces and the metal posts take the chosen colour
const PACK = { length: 76, width: 37, height: 44, floor: 37.3, back: -36, leads: 32.6, cells: 6, mah: 1300 } // the battery as it was modelled; leads: how high they leave it
const PLUG = { x: -100, z: 21 } // where the battery's plug meets the drone's

// Which pieces move together when the drone is taken apart, what they belong to, how they move, and if they hide the wiring.
const SETS = [
  [/^Battery/, 'battery', [0, 0, 84], true],
  [/^Frame:1 \/ (Top plate|Top screws)|^GPS/, 'frame', [0, 0, 56], true],
  [/Video transmitter/, 'video', [0, 0, 42], true],
  [/Flight controller/, 'frame', [0, 0, 30], true],
  [/4-in-1 ESC/, 'frame', [0, 0, 15]],
  [/^VTX Antenna/, 'video', [-46, 0, 26]],
  [/Receiver antenna/, 'video', [-34, 0, 4]],
  [/^Receiver/, 'video', [34, 0, 0]],
  [/^Power lead/, 'frame', [-56, 0, 0]],
  [/^FPV Camera/, 'video', [52, 0, 8]],
  [/Camera side plate/, 'frame', [36, 0, 8]],
  [/^(Frame|Stack)/, 'frame', [0, 0, -4]],
]
const STAND_IN = /^(Motor 2207|Prop 5\.1in):/

// the text on the sides and the top of the battery, for packs other than the one that was modelled
function packLabel(cells, mah) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 304
  const g = c.getContext('2d')
  g.lineJoin = 'round'
  g.font = '800 158px sans-serif'
  g.strokeStyle = '#120d0a'
  g.lineWidth = 9
  g.strokeText(mah, 14, 148, 484)
  g.fillStyle = '#ffffff'
  g.fillText(mah, 14, 148, 484)
  g.fillStyle = '#120d0a'
  g.font = '800 84px sans-serif'
  g.fillText(`${cells}S  ${(cells * 3.7).toFixed(1)} V`, 14, 262, 484)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function roundedBox(depth, width, height, radius) {
  const s = new THREE.Shape()
  const [w, h] = [width / 2 - radius, height / 2 - radius]
  s.absarc(w, h, radius, 0, Math.PI / 2)
  s.absarc(-w, h, radius, Math.PI / 2, Math.PI)
  s.absarc(-w, -h, radius, Math.PI, Math.PI * 1.5)
  s.absarc(w, -h, radius, Math.PI * 1.5, Math.PI * 2)
  const g = new THREE.ExtrudeGeometry(s, { depth: depth - 1.6, bevelThickness: 0.8, bevelSize: 0.8, bevelOffset: -0.8, bevelSegments: 3, curveSegments: 8 })
  g.translate(0, 0, -(depth - 1.6) / 2)
  g.rotateX(Math.PI / 2) // outline across and up, thickness along the nose
  g.rotateZ(Math.PI / 2)
  return g
}

export async function loadRealDrone() {
  const [{ quad }, motor, props] = await Promise.all([loadQuad(THREE, { lite: true }), loadModel(MODELS.motor), loadModel(MODELS.props)])
  const drone = new THREE.Group()
  const byCategory = { frame: [], motor: [], prop: [], battery: [], video: [], color: [] }
  const exploders = []
  const blades = []
  const bells = []
  const discs = []
  const labels = []

  // every group of parts has surfaces of its own, so one group can glow without the others
  const copies = new Map()
  const own = (category, material) => {
    const cat = PRINTED.has(material.name) ? 'color' : category
    const key = `${cat}|${material.uuid}`
    if (!copies.has(key)) {
      const copy = material.clone()
      copies.set(key, copy)
      byCategory[cat].push(copy)
    }
    return copies.get(key)
  }
  const make = (category, options) => {
    const m = new THREE.MeshStandardMaterial(options)
    byCategory[category].push(m)
    return m
  }
  const dress = (root, category) => root.traverse((o) => {
    if (!o.isMesh) return
    o.material = own(category, o.material)
    o.castShadow = true
    o.receiveShadow = true
  })
  // a group that moves in the take-apart view; what goes inside keeps the files' directions
  const part = (category, move, cover = false) => {
    const g = new THREE.Group()
    g.userData.category = category
    g.userData.cover = cover
    const cad = new THREE.Group()
    cad.quaternion.copy(TO_DRONE)
    g.add(cad)
    drone.add(g)
    exploders.push({ g, vec: v(...move) })
    return cad
  }

  // ---- everything that is bolted to the frame ----
  const seats = SETS.map(([, category, move, cover]) => part(category, move, cover))
  const wireGroup = new THREE.Group()
  drone.add(wireGroup)
  const wireMats = MOTORS.map(() => new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.5 }))
  const wires = new THREE.Group()
  wires.quaternion.copy(TO_DRONE)
  wireGroup.add(wires)
  const pieces = {}
  for (const group of [...quad.children]) {
    for (const piece of [...group.children]) {
      if (STAND_IN.test(piece.name)) continue
      if (/^Motor leads/.test(piece.name)) {
        const c = new THREE.Box3().setFromObject(piece).getCenter(new THREE.Vector3())
        const i = MOTORS.findIndex((m) => Math.sign(m.at[0]) === Math.sign(c.x) && Math.sign(m.at[1]) === -Math.sign(c.y))
        piece.traverse((o) => {
          if (!o.isMesh) return
          o.castShadow = true
          if (o.material.metalness < 0.5) o.material = wireMats[i]
        })
        wires.add(piece)
        continue
      }
      const at = SETS.findIndex(([names]) => names.test(piece.name))
      if (at < 0) continue
      dress(piece, SETS[at][1])
      seats[at].add(piece)
      pieces[piece.name.split(' / ')[1]] = piece
    }
  }

  // ---- motors and propellers: one set of surfaces for all four ----
  const isRotor = (o) => { for (let q = o; q; q = q.parent) if (ROTOR.some((name) => q.name.startsWith(name))) return true; return false }
  const fixedModel = mergeByMaterial(THREE, motor, (o) => !isRotor(o))
  const rotorModel = mergeByMaterial(THREE, motor, isRotor)
  dress(fixedModel, 'motor')
  dress(rotorModel, 'motor')
  const bellTops = byCategory.motor.filter((m) => m.name === 'orange')
  const seen = { transparent: true, opacity: 0.86, roughness: 0.16 }
  const bladeMats = { 1: make('prop', { ...seen, color: CW }), [-1]: make('prop', { ...seen, color: CCW }) }
  const hubMat = make('prop', { color: 0x1a1c20, roughness: 0.35, metalness: 0.3 })
  const spots = MOTORS.map((m, i) => {
    const [f, l] = [Math.sign(m.at[0]) * WHEEL, -Math.sign(m.at[1]) * WHEEL]
    const out = [Math.sign(m.at[0]), Math.sign(m.at[1])]
    const seat = part('motor', [out[0] * 26, out[1] * 26, 22])
    const body = new THREE.Group()
    body.position.set(f, l, MOTOR_Z)
    seat.add(body)
    const fixed = fixedModel.clone()
    fixed.rotation.z = Math.atan2(l, f)
    const bell = rotorModel.clone()
    body.add(fixed, bell)
    // the viewer turns the propeller and the bell about "up", so they hang in upright groups
    const propSeat = part('prop', [out[0] * 26, out[1] * 26, 58])
    const spin = new THREE.Group()
    propSeat.parent.add(spin)
    const cad = new THREE.Group()
    cad.quaternion.copy(TO_DRONE)
    cad.rotateZ(i * 0.7)
    spin.add(cad)
    const three = props.children.find((p) => p.name === (m.dir > 0 ? 'Prop 5143 CW' : 'Prop 5143 CCW')).clone(true)
    three.position.set(0, 0, 0)
    three.traverse((o) => { if (o.isMesh) { o.material = bladeMats[m.dir]; o.castShadow = true } })
    cad.add(three)
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ color: 0xcfd6e2, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }))
    disc.rotation.x = -Math.PI / 2
    propSeat.parent.add(disc)
    blades[i] = spin
    bells[i] = { set angle(a) { bell.rotation.z = a } }
    discs[i] = disc
    return { f, r: -l, dir: m.dir, body, spin, three, two: null, disc }
  })

  // ---- the action camera in its printed cage, above the nose ----
  const action = new THREE.Group()
  {
    const black = make('video', { color: 0x15171a, roughness: 0.62 })
    const shiny = make('video', { color: 0x08090b, roughness: 0.18, metalness: 0.4 })
    const glass = make('video', { color: 0x16335f, roughness: 0.04, metalness: 0.5 })
    const printed = make('color', { color: 0xffffff, roughness: 0.75 })
    printed.name = 'printed'
    const add = (geometry, material, x, y, z) => {
      const mesh = new THREE.Mesh(geometry, material)
      mesh.position.set(x, y, z)
      mesh.castShadow = mesh.receiveShadow = true
      action.add(mesh)
      return mesh
    }
    const round = (r, h) => new THREE.CylinderGeometry(r, r, h, 40).rotateZ(Math.PI / 2)
    add(roundedBox(29, 44, 37, 5), black, 0, 0, 0)
    add(roundedBox(20, 47.5, 40.5, 6), printed, -3, 0, 0)
    add(roundedBox(26, 24, 5, 2), printed, -3, 0, -22)
    add(roundedBox(5, 21, 21, 4), shiny, 15.4, 9, 6)
    add(round(8.2, 2), black, 18.6, 9, 6)
    add(round(6.4, 0.6), glass, 19.8, 9, 6)
    add(roundedBox(1.6, 15, 13, 1.6), shiny, 14.6, -11.5, 8)
    add(round(1.1, 0.6), make('video', { color: 0xd9302a, roughness: 0.4 }), 15, -11.5, -10)
    action.position.set(60, 0, 63)
    action.rotation.y = -0.2 // tilted up, as pilots mount it
    seats[8].add(action)
  }

  // stand on the feet
  drone.updateMatrixWorld(true)
  const floor = new THREE.Box3().setFromObject(drone).min.y
  for (const child of drone.children) for (const inner of child.children) inner.position.y -= floor

  function configure({ motor: m, prop, battery, video, color }) {
    // motor: a wider or taller stator makes a wider or taller motor; the top takes the motor's colour
    const wide = (m.stator[0] / 2 + 3.2) / 14.2
    const tall = (13 + m.stator[1]) / 20
    for (const material of bellTops) material.color.set(m.bellColor)
    const radius = (prop.diameterIn * 25.4) / 2
    for (const s of spots) {
      s.body.scale.set(wide, wide, tall)
      const up = MOTOR_Z + PROP_Z * tall - floor
      s.spin.position.copy(v(s.f, s.r, up))
      s.disc.position.copy(v(s.f, s.r, up + 3))
      s.disc.scale.setScalar(radius)
      if (s.two) { s.two.traverse((o) => o.geometry?.dispose()); s.spin.remove(s.two); s.two = null }
      s.three.visible = prop.blades === 3
      s.three.scale.set(radius / 64.8, radius / 64.8, prop.pitchIn / 4.3)
      if (prop.blades !== 3) {
        s.two = new THREE.Group()
        const shape = makeBlade({ radiusMm: radius, pitchIn: prop.pitchIn, dir: s.dir, blades: prop.blades })
        for (let b = 0; b < prop.blades; b += 1) {
          const blade = new THREE.Mesh(shape, bladeMats[s.dir])
          blade.rotation.y = (b / prop.blades) * Math.PI * 2
          blade.castShadow = true
          s.two.add(blade)
        }
        s.two.add(new THREE.Mesh(new THREE.LatheGeometry(HUB_PROFILE.map(([x, y]) => new THREE.Vector2(x, y)), 36), hubMat))
        s.spin.add(s.two)
      }
    }
    // battery: the pack stretches to its real size; the leads follow its back end
    const [long, wideB, high] = [battery.size[0] / PACK.length, battery.size[1] / PACK.width, battery.size[2] / PACK.height]
    const stretch = (piece, x, y, z) => { if (piece) { piece.scale.set(x, y, z); piece.position.z = PACK.floor * (1 - z) } }
    const pack = pieces['LiPo 6S 1300mAh']
    stretch(pack, long, wideB, high)
    stretch(pieces['Battery strap'], 1, wideB, high)
    // the plug stays on the drone's own plug; the leads reach from there to the end of the pack
    const leads = pieces['Battery leads']
    if (leads) {
      const [x, z] = [(PACK.back * long - PLUG.x) / (PACK.back - PLUG.x), (PACK.floor + PACK.leads * high - PLUG.z) / (PACK.floor + PACK.leads - PLUG.z)]
      leads.scale.set(x, 1, z)
      leads.position.set(PLUG.x * (1 - x), 0, PLUG.z * (1 - z))
    }
    const balance = pieces['Balance lead']
    if (balance) balance.position.set(PACK.back * (long - 1), 0, 13 * (high - 1))
    for (const l of labels.splice(0)) { l.material.map.dispose(); l.material.dispose(); l.geometry.dispose(); l.removeFromParent() }
    const asModelled = battery.cells === PACK.cells && battery.mah === PACK.mah // its wrap has the numbers printed on it
    pack.traverse((o) => { if (o.isMesh && o.material.name === 'wrap_6s1300') o.material.map = printOf(THREE, asModelled ? 'wrap_6s1300' : 'wrap_plain') })
    const map = packLabel(battery.cells, battery.mah)
    for (const side of asModelled ? [] : [1, -1]) {
      const face = new THREE.Mesh(new THREE.PlaneGeometry(35, 20.8), new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2 }))
      face.position.set(-16, side * 18.75, 68.6) // behind the strap, above the name
      face.rotation.set(Math.PI / 2, side > 0 ? Math.PI : 0, 0)
      pack.add(face)
      labels.push(face)
    }
    // video: an analog camera is the smaller one
    const small = video.id === 'analog' ? 0.86 : 1
    const camera = pieces['FPV camera']
    if (camera) { camera.scale.setScalar(small); camera.position.set(40 * (1 - small), 0, 28 * (1 - small)) }
    action.visible = !!video.actionCam
    for (const name of ['GPS module', 'GPS wires']) if (pieces[name]) pieces[name].visible = !action.visible // the camera's cage stands in its place
    for (const material of byCategory.color) material.color.set(color.hex)
  }

  return {
    drone, byCategory, exploders, blades, bells, discs, wireGroup, wireMats, configure,
    dispose() {
      drone.traverse((o) => { o.geometry?.dispose() })
      for (const m of [...Object.values(byCategory).flat(), ...wireMats, ...discs.map((d) => d.material)]) { m.map?.dispose(); m.dispose() }
      for (const l of labels) { l.material.map.dispose(); l.material.dispose() }
    },
  }
}
