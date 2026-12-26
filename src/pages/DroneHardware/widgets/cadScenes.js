// 3D scenes built from the real EgireRobotics CAD models (Fusion → scripts/cad_to_glb.py → public/models/*.glb).
// They plug into the same Scene3D stage as the drawn scenes in scenes.js, which stay as they are: each `create...` takes
// { THREE, scene, camera, controls } and returns { update(state, seconds, dt), dispose() }.
//
// The models are in millimetres with Z up, as drawn in Fusion. The stage has Y up, so every model sits in a group turned a
// quarter turn about X. Moves below are written in the model's own frame (Z up).
import { label } from './label.js'
import { COMMUTATION, commutationStep } from '../hardware.js'
import { loadQuad, mergeByMaterial } from './realParts.js'

const TAU = Math.PI * 2
export const MODELS = {
  motor: '/models/egire-2207-motor.glb',
  quad: '/models/nazgul5-quad.glb',
  props: '/models/prop-5143.glb',
  esc: '/models/er60-esc.glb',
  fc: '/models/er-h7-fc.glb',
  parts: '/models/fpv-parts.glb', // the realistic camera, battery, antenna and so on (realParts.js)
}

// ------------------------------------------------------------------ loading
// The file is fetched once per visit; the 3D objects are rebuilt each time a stage is built, because a stage frees its own.
const files = new Map()
function fetchModel(url) {
  if (!files.has(url)) {
    const p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${url}: ${r.status}`)
      return r.arrayBuffer()
    })
    p.catch(() => files.delete(url)) // try again next time
    files.set(url, p)
  }
  return files.get(url)
}

// Our converter (scripts/cad_to_glb.py) squeezes each body by its own amount in x, y and z and writes its true surface directions.
// three.js undoes the squeeze for directions too, which bends the light on slanted faces. This puts the squeeze in first, so it comes out right.
function straightenLight(scene) {
  const seen = new Set()
  scene.traverse((o) => {
    if (!o.isMesh || seen.has(o.geometry)) return
    seen.add(o.geometry)
    const { x, y, z } = o.scale
    const n = o.geometry.attributes.normal
    if (!n || (x === y && y === z)) return
    const straight = new Float32Array(n.count * 3)
    for (let i = 0; i < n.count; i += 1) {
      const v = [n.getX(i) * x, n.getY(i) * y, n.getZ(i) * z]
      const long = Math.hypot(...v) || 1
      straight.set([v[0] / long, v[1] / long, v[2] / long], i * 3)
    }
    o.geometry.setAttribute('normal', new o.geometry.index.constructor(straight, 3))
  })
}

export async function loadModel(url) {
  const [{ GLTFLoader }, data] = await Promise.all([import('three/examples/jsm/loaders/GLTFLoader.js'), fetchModel(url)])
  return new Promise((resolve, reject) => new GLTFLoader().parse(data, '', (gltf) => {
    // three.js tidies node names (spaces become _, and : and / go); the file keeps each part's real name in its extras
    gltf.scene.traverse((o) => { if (o.userData.name) o.name = o.userData.name })
    if (gltf.asset?.generator?.includes('cad_to_glb')) straightenLight(gltf.scene)
    resolve(gltf.scene)
  }, reject))
}

// every part gets materials of its own, so one part can glow or fade without the others
export function ownMaterials(part) {
  const mats = []
  part.traverse((o) => {
    if (!o.isMesh) return
    o.material = o.material.clone()
    mats.push(o.material)
  })
  part.userData.mats = mats
  part.userData.base = mats.map((m) => ({ color: m.color.clone(), opacity: m.opacity }))
  return mats
}

export function glow(part, colour, amount) {
  for (const m of part.userData.mats || []) {
    m.emissive.set(colour)
    m.emissiveIntensity = amount
  }
}

export function fade(part, opacity) {
  // relative to the material's own opacity: a translucent prop or solder mask stays translucent at 1
  const base = part.userData.base || []
  part.userData.mats?.forEach((m, k) => {
    const o = (base[k]?.opacity ?? 1) * opacity
    const see = o < 0.99
    // three.js bakes "opaque" into the shader, so switching it needs a recompile
    if (m.transparent !== see) m.needsUpdate = true
    m.transparent = see
    m.opacity = o
    m.depthWrite = !see
  })
}

export const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))

// Click (not drag) on a part: `pick(part)` gets the part under the pointer, or null for empty space.
export function clickToPick(THREE, camera, dom, parts, pick) {
  const ray = new THREE.Raycaster()
  const at = new THREE.Vector2()
  let down = null
  const onDown = (e) => { down = [e.clientX, e.clientY] }
  const onUp = (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return
    const r = dom.getBoundingClientRect()
    at.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    ray.setFromCamera(at, camera)
    const hit = ray.intersectObjects(parts(), true).find((h) => h.object.visible && (h.object.material?.opacity ?? 1) > 0.3)
    let o = hit?.object
    while (o && !o.userData.isPart) o = o.parent
    pick(o || null)
  }
  dom.addEventListener('pointerdown', onDown)
  dom.addEventListener('pointerup', onUp)
  return () => {
    dom.removeEventListener('pointerdown', onDown)
    dom.removeEventListener('pointerup', onUp)
  }
}

// Gently keeps the model in view as it grows and shrinks: the point the camera turns about follows the model, and after a
// step the camera moves in or out to fit it. Once the viewer drags or zooms, the distance is theirs until the next step.
export function framer(THREE, camera, controls, { fill = 2.1, min = 70 } = {}) {
  const box = new THREE.Box3()
  const centre = new THREE.Vector3()
  const size = new THREE.Vector3()
  let mine = true
  const onStart = () => { mine = false }
  controls.addEventListener('start', onStart)
  return {
    again() { mine = true },
    update(object, dt) {
      box.setFromObject(object)
      if (box.isEmpty()) return
      box.getCenter(centre)
      box.getSize(size)
      const k = 1 - Math.exp(-dt * 3)
      const move = centre.clone().sub(controls.target).multiplyScalar(k)
      controls.target.add(move)
      camera.position.add(move)
      if (mine) {
        const want = Math.max(min, Math.max(size.y, size.x * 0.75, size.z * 0.75) * fill)
        const away = camera.position.clone().sub(controls.target)
        const d = away.length()
        away.setLength(d + (want - d) * k)
        camera.position.copy(controls.target).add(away)
      }
    },
    dispose() { controls.removeEventListener('start', onStart) },
  }
}

// ------------------------------------------------------------------ the 2207 motor
// The assembly order is the one in the motor's README and animation in the hardware folder.
export const MOTOR_STEPS = [
  { title: 'All eleven kinds of part, laid out', parts: [], text: 'Every part you see here is one part in the Fusion model: 32 pieces of 11 kinds, 41 g in all. The steps build it the way it is built on the bench.' },
  { title: 'Press the bottom bearing into the base', parts: ['Bearing Bottom'], text: 'The base is 7075 aluminium. Its tube holds two 684ZZ ball bearings (4 mm hole, 9 mm across). The bottom one goes in from underneath.' },
  { title: 'Fit the stator on the base tube', parts: ['Stator'], text: 'The stator is the part that never moves: a stack of thin steel sheets with 12 teeth, each wound with copper wire. It is 22 mm across and 7 mm tall, and that is where the name 2207 comes from.' },
  { title: 'Press in the top bearing', parts: ['Bearing Top'], text: 'Two bearings far apart keep the shaft straight, so the bell cannot wobble into the stator at 40,000 rpm.' },
  { title: 'Bond 14 N52 magnets inside the bell', parts: ['Magnet'], text: '14 curved magnets, alternating north and south, are glued to the inside of the bell. 12 coils and 14 magnets is written 12N14P, the most common layout in drone motors.' },
  { title: 'Lower the bell over the stator', parts: ['Bell'], text: 'The bell and its magnets are the part that spins, outside the stator. A motor built this way is called an outrunner. The gap between magnets and teeth is a fraction of a millimetre.' },
  { title: 'Press the unibell top into the bell', parts: ['Unibell Top'], text: 'The top closes the bell, stiffens it and carries the shaft. Its spokes let air through to cool the windings.' },
  { title: 'Slide the 5 mm titanium shaft through', parts: ['Shaft'], text: 'A titanium shaft bends less and survives crashes better than steel for its weight. It runs through both bearings, so it spins with the bell.' },
  { title: 'Lock the shaft with the C-clip', parts: ['C-Clip'], text: 'A small spring clip under the bottom bearing stops the bell and shaft lifting off the base. On a cheap motor this clip is often what fails in a crash.' },
  { title: 'Thread on the M5 prop nut', parts: ['Prop Nut'], text: 'An M5 nut with a nylon ring (nylock) holds the propeller. The nylon grips the thread so vibration cannot undo it.' },
  { title: 'Route the three phase wires', parts: ['Phase Wires'], text: 'Three wires, A, B and C, run from the windings to the ESC. Swap any two of them and the motor spins the other way.' },
  { title: 'Four M3 screws hold it to the arm', parts: ['Screw'], text: 'M3 × 6 screws on a 16 × 16 mm square. Too long a screw would touch the windings and short them, which is why screw length matters.' },
]

// where each part waits before its step: [step, [dx, dy, dz]] in millimetres. A part moves home when its step plays.
function motorMoves(name, part) {
  if (name === 'Bearing Bottom') return [[1, [0, 0, -12]]]
  if (name === 'Stator') return [[2, [0, 0, 22]]]
  if (name === 'Bearing Top') return [[3, [0, 0, 34]]]
  if (name.startsWith('Magnet')) {
    // straight out from the middle of the motor, then down with the bell
    const out = new part.position.constructor(1, 0, 0).applyQuaternion(part.quaternion)
    return [[4, [out.x * 11, out.y * 11, 0]], [5, [0, 0, 46]]]
  }
  if (name === 'Bell') return [[5, [0, 0, 46]]]
  if (name === 'Unibell Top') return [[6, [0, 0, 64]]]
  if (name === 'Shaft') return [[7, [0, 0, 82]]]
  if (name === 'C-Clip') return [[8, [0, 0, -22]]]
  if (name === 'Prop Nut') return [[9, [0, 0, 98]]]
  if (name === 'Phase Wires') return [[10, [-16, 0, 0]]]
  if (name.startsWith('Screw')) return [[11, [0, 0, -30]]]
  return []
}

export const MOTOR_INFO = {
  Base: 'Base: 7075 aluminium. Holds the stator and both bearings, and bolts to the arm.',
  Stator: 'Stator: steel sheets with 12 copper-wound teeth. It never moves; its coils pull the magnets round.',
  Bell: 'Bell: red anodised 7075 aluminium. It spins, carrying the magnets.',
  'Unibell Top': 'Unibell top: closes and stiffens the bell; the spokes cool the windings.',
  Shaft: 'Shaft: 5 mm titanium, through both bearings. The propeller goes on its top.',
  'C-Clip': 'C-clip: keeps the shaft and bell from lifting off.',
  'Prop Nut': 'Prop nut: M5 nylock. The nylon ring stops vibration undoing it.',
  'Phase Wires': 'Phase wires A, B, C: from the windings to the ESC.',
  Bearing: 'Bearing: 684ZZ, 4 × 9 × 4 mm, sealed.',
  Magnet: 'Magnet: N52 neodymium arc. 14 of them, alternating north and south.',
  Screw: 'Screw: M3 × 6 with threadlock. Four on a 16 × 16 mm square.',
}
export const motorInfoFor = (name) => MOTOR_INFO[name] || MOTOR_INFO[Object.keys(MOTOR_INFO).find((k) => name.startsWith(k))] || name

export const ROTOR = ['Bell', 'Unibell Top', 'Shaft', 'C-Clip', 'Prop Nut', 'Magnet']
const PHASE_ORDER = 'AABBCCAABBCC' // the usual winding for 12 coils and 14 magnets, going round the stator
const PHASE_COLOUR = { in: '#ff8a1f', out: '#3fa7ff' }

// state: { mode: 'build' | 'spin', step, angle (radians) or speed (turns a second), seeInside, picked, onPick }
export function createMotorCad({ THREE, scene, camera, controls }) {
  const holder = new THREE.Group()
  holder.rotation.x = -Math.PI / 2
  holder.position.y = 36
  scene.add(holder)
  let live = {}
  let parts = []
  let shown = 0
  let angle = 0
  let lastStep = -1
  let lastMode = ''
  let gone = false
  const windings = []
  const phaseWires = { A: null, B: null, C: null }
  const frame = framer(THREE, camera, controls, { fill: 1.75, min: 70 })
  const unpick = clickToPick(THREE, camera, controls.domElement, () => parts, (p) => live.onPick?.(p ? p.name : null))
  const z = new THREE.Vector3(0, 0, 1)
  const turn = new THREE.Quaternion()

  loadModel(MODELS.motor).then((model) => {
    if (gone) return
    holder.add(model)
    parts = [...model.children]
    for (const part of parts) {
      part.userData.isPart = true
      part.userData.home = part.position.clone()
      part.userData.homeQ = part.quaternion.clone()
      part.userData.moves = motorMoves(part.name, part)
      part.userData.rotor = ROTOR.some((r) => part.name.startsWith(r))
      ownMaterials(part)
      if (part.name === 'Stator') {
        for (const body of part.children) {
          if (!body.name.includes('Winding')) continue
          const b = new THREE.Box3().setFromObject(body)
          const c = b.getCenter(new THREE.Vector3())
          holder.worldToLocal(c)
          body.traverse((o) => { if (o.isMesh) o.material = o.material.clone() })
          windings.push({ body, at: Math.atan2(c.y, c.x) })
        }
      }
      if (part.name === 'Phase Wires') {
        for (const body of part.children) {
          const m = body.name.match(/Phase ([ABC])$/)
          if (m) {
            body.traverse((o) => { if (o.isMesh) o.material = o.material.clone() })
            phaseWires[m[1]] = body
          }
        }
      }
    }
    windings.sort((a, b) => a.at - b.at)
    windings.forEach((w, i) => { w.phase = PHASE_ORDER[i] })
  }).catch(() => live.onError?.())

  const setBodyGlow = (body, colour, amount) => body?.traverse((o) => {
    if (!o.isMesh) return
    o.material.emissive.set(colour)
    o.material.emissiveIntensity = amount
  })

  return {
    update(state, seconds, dt) {
      live = state
      if (!parts.length) return
      const spin = state.mode === 'spin'
      const target = spin ? MOTOR_STEPS.length - 1 : state.step
      if (lastStep === -1) shown = target // a stage opens on its step, without playing the build up to it
      if (target !== lastStep || state.mode !== lastMode) { frame.again(); lastStep = target; lastMode = state.mode }
      shown += Math.sign(target - shown) * Math.min(Math.abs(target - shown), dt * (Math.abs(target - shown) > 2 ? 4 : 1.2))
      if (spin) angle = state.angle ?? (angle + dt * TAU * (state.speed ?? 0.25)) % TAU // the lesson can drive the turn itself, to show which step the ESC is on
      else angle *= Math.max(0, 1 - dt * 3) // come back to rest
      turn.setFromAxisAngle(z, angle)
      const current = MOTOR_STEPS[Math.round(target)]
      for (const part of parts) {
        const { home, homeQ, moves, rotor } = part.userData
        const p = home.clone()
        for (const [step, [dx, dy, dz]] of moves) {
          const left = 1 - ease(shown - (step - 1))
          p.x += dx * left
          p.y += dy * left
          p.z += dz * left
        }
        if (rotor) {
          p.applyQuaternion(turn)
          part.quaternion.copy(turn).multiply(homeQ)
        } else {
          part.quaternion.copy(homeQ)
        }
        part.position.copy(p)
        const isCurrent = !spin && target > 0 && current.parts.some((n) => part.name.startsWith(n))
        const isPicked = state.picked === part.name
        glow(part, isPicked ? '#3fa7ff' : '#ff8a1f', isPicked ? 0.55 : isCurrent ? 0.35 + 0.15 * Math.sin(seconds * 5) : 0)
        // to see the magnets and coils at work, the bell and its top can be made see-through
        const seeThrough = spin && state.seeInside && (part.name === 'Bell' || part.name === 'Unibell Top')
        fade(part, seeThrough ? 0.18 : 1)
        // magnets show their poles while spinning: north red, south blue
        if (part.name.startsWith('Magnet')) {
          const n = Number(part.name.split(' ')[1])
          part.userData.mats.forEach((m, i) => m.color.copy(spin ? new THREE.Color(n % 2 ? '#d8423a' : '#3d7fe0') : part.userData.base[i].color))
        }
      }
      // the ESC drives two of the three phases at a time; the coils of those phases light up
      const step = commutationStep((angle * 7 * 180) / Math.PI)
      const { from, to } = COMMUTATION[step]
      for (const w of windings) {
        const on = spin && (w.phase === from || w.phase === to)
        setBodyGlow(w.body, w.phase === from ? PHASE_COLOUR.in : PHASE_COLOUR.out, on ? 0.9 : 0)
      }
      for (const [ph, body] of Object.entries(phaseWires)) {
        const on = spin && (ph === from || ph === to)
        setBodyGlow(body, ph === from ? PHASE_COLOUR.in : PHASE_COLOUR.out, on ? 0.8 : 0)
      }
      frame.update(holder, dt)
    },
    dispose() {
      gone = true
      unpick()
      frame.dispose()
    },
  }
}

// ------------------------------------------------------------------ the 5-inch quad, built from our own parts
// The frame comes from the Nazgul5-style quad model; the camera, receiver, video transmitter, battery and wires are the realistic
// ones of realParts.js. Its simple motors, props
// and stack boards are swapped for the real EgireRobotics 2207 motor, the 5143 CW and CCW props, the ER60 4-in-1 ESC and the
// ER-H7 flight controller, each placed where the frame model puts its stand-in. The stand-ins stay in the file, hidden.
export const QUAD_STEPS = [
  { title: 'The kit, laid out', parts: [], text: 'Our 5-inch quad: a 240 mm true-X carbon frame with our own 2207 motors, 5143 props, ER60 4-in-1 ESC and ER-H7 flight controller, all from our CAD files.' },
  { title: 'Start with the bottom plate and fit four motors', parts: ['Motor'], text: 'The 5 mm carbon unibody is the whole skeleton: 240 mm from motor to opposite motor. Each EgireRobotics 2207 bolts to an arm tip with four M3 screws, its wires running in along the arm.' },
  { title: 'Build the stack: ESC, flight controller, video transmitter', parts: ['Stack', 'Power lead', 'Motor leads'], text: 'Our ER60 ESC at the bottom, nearest the motor wires, then our ER-H7 flight controller, then the video transmitter. All three sit on four M3 bolts, 30.5 mm apart, on soft rubber grommets so motor vibration does not reach the gyro.' },
  { title: 'Add the receiver', parts: ['Receiver'], text: 'The ELRS 2.4 GHz receiver hears your radio and tells the flight controller what your sticks are doing.' },
  { title: 'Fit the camera between the side plates', parts: ['FPV Camera', 'Camera side plate'], text: 'A 19 mm FPV camera sits between two 2 mm side plates, tilted up 30° so you can see forward when the quad leans into fast flight.' },
  { title: 'Standoffs and the top plate', parts: ['Standoff', 'Top plate', 'Top screws', 'GPS'], text: 'Four 30 mm aluminium standoffs hold the 2.5 mm top plate. Together the plates make a box that is much stiffer than either plate alone.' },
  { title: 'The video antenna, out the back', parts: ['VTX Antenna'], text: 'The lollipop antenna points up and back, away from the carbon, because carbon blocks radio.' },
  { title: 'Props on: two CW, two CCW', parts: ['Prop 5.1in'], text: 'Our 5143 props: front-left and back-right turn clockwise, the other two anticlockwise. Diagonal pairs spin the same way, so their twisting forces cancel and the quad does not spin round.' },
  { title: 'Battery and strap on top', parts: ['Battery'], text: 'A 6S 1100–1300 mAh LiPo on a grip pad, held by a strap. Ready to fly: about 600 g with the battery.' },
]

function quadMoves(name) {
  const [occ, body = ''] = name.split(' / ')
  if (occ.startsWith('Motor leads')) return [[2, [0, 0, 26]]]
  if (occ.startsWith('Power lead')) return [[2, [-40, 0, 20]]]
  if (occ.startsWith('GPS')) return [[5, [0, 0, 84]]]
  if (body.startsWith('Top screws')) return [[5, [0, 0, 92]]]
  if (body === 'Receiver antenna') return [[6, [-34, 0, 0]]]
  if (occ.startsWith('Motor')) return [[1, [0, 0, 34]]]
  if (occ.startsWith('Stack')) {
    if (body.startsWith('Stack bolt')) return [[2, [0, 0, -34]]]
    if (/ESC/.test(body)) return [[2, [0, 0, 26]]]
    if (/Grommet( \((0|2|4|6)\))?$/.test(body)) return [[2, [0, 0, 26]]]
    if (/Flight|MCU|USB|Grommet/.test(body)) return [[2, [0, 0, 42]]]
    return [[2, [0, 0, 58]]]
  }
  if (occ.startsWith('Receiver')) return [[3, [0, 0, 30]]]
  if (occ.startsWith('FPV Camera')) return [[4, [44, 0, 0]]]
  if (body.startsWith('Camera side plate')) return [[4, [0, body.includes('(1)') ? 26 : -26, 0]]]
  if (body.startsWith('Standoff')) return [[5, [0, 0, 44]]]
  if (body.startsWith('Top plate')) return [[5, [0, 0, 70]]]
  if (occ.startsWith('VTX Antenna')) return [[6, [-34, 0, 26]]]
  if (occ.startsWith('Prop')) return [[7, [0, 0, 56]]]
  if (occ.startsWith('Battery')) return [[8, [0, 0, 64]]]
  return []
}

export const QUAD_INFO = [
  ['Bottom plate', 'Bottom plate: 5 mm carbon unibody, true X, 240 mm motor to motor. Arms taper from 16 to 12 mm.'],
  ['Top plate', 'Top plate: 2.5 mm carbon, 100 × 48 mm, with slots for the battery strap.'],
  ['Standoff', 'Standoff: M3 × 30 mm aluminium. Four of them space the plates.'],
  ['Camera side plate', 'Camera side plate: 2 mm carbon, spaced for a 19 mm camera.'],
  ['EgireRobotics 2207', 'Our EgireRobotics 2207 motor: 1850 KV for 6S, 12 coils and 14 magnets, 41 g, on a 16 × 16 mm M3 mount.'],
  ['Motor', 'Motor: 2207, 1750–1900 KV for 6S, on a 16 × 16 mm M3 mount.'],
  ['Prop nut', 'Prop nut: M5 nylock, holds the propeller on the shaft.'],
  ['5143', 'Our 5143 prop: 5.1 in across, 4.3 in pitch, three blades, polycarbonate, 3.2 g.'],
  ['Prop', 'Prop: 5.1-inch three-blade, polycarbonate. Two CW, two CCW.'],
  ['ER60', 'Our ER60 4-in-1 ESC: four AM32 controllers, 24 MOSFETs, 3–6S, 60 A class per motor, 6 layers.'],
  ['ESC', '4-in-1 ESC: switches the battery current to the motors.'],
  ['ER-H7', 'Our ER-H7 flight controller: STM32H743 at 480 MHz, ICM-42688-P gyro, barometer, OSD, 16 MB blackbox.'],
  ['Flight controller', 'Flight controller: reads the gyro thousands of times a second.'],
  ['VTX Antenna', 'VTX antenna: a 5.8 GHz lollipop, kept clear of the carbon.'],
  ['Printed antenna holder', 'Antenna holder: soft 3D-printed TPU. It bends in a crash, so the antenna does not break.'],
  ['VTX', 'Video transmitter: sends the camera picture to your goggles on 5.8 GHz.'],
  ['Grommet', 'Grommet: soft rubber that keeps motor vibration away from the gyro.'],
  ['Stack bolt', 'Stack bolt: M3, through all three boards.'],
  ['Video transmitter', 'Video transmitter: sends the camera picture to your goggles on 5.8 GHz. The fins carry its heat away.'],
  ['Receiver antenna', 'Receiver antenna: a T-shaped 2.4 GHz antenna in a plastic tube, held across the back, clear of the carbon.'],
  ['Receiver', 'Receiver: ExpressLRS 2.4 GHz, hears your radio.'],
  ['FPV Camera', 'FPV camera: 19 mm micro camera with an M12 lens.'],
  ['Balance lead', 'Balance lead: one thin wire for each cell, so the charger can check all six.'],
  ['Battery strap', 'Battery strap: woven nylon with a metal buckle. It goes through the slots of the top plate.'],
  ['Battery grip pad', 'Grip pad: rubber that stops the battery sliding.'],
  ['Capacitor', 'Capacitor: 470 µF, 35 V, on the battery pads. It swallows the voltage spikes of the motors.'],
  ['Power lead', 'Power lead: thick silicone wire from the battery pads to an XT60 plug.'],
  ['Motor leads', 'Motor wires: three from each motor, soldered to its three pads on the ESC.'],
  ['GPS', 'GPS: finds the drone\'s place, for rescue and for finding it after a crash.'],
  ['Battery', 'Battery: 6S LiPo, 1100–1300 mAh, XT60 plug, held by a strap on a grip pad.'],
]
// the part's own name first (the stack's group name has ESC in it, for example), then the name of what it belongs to
export function quadInfoFor(name) {
  const [occ, body = ''] = name.split(' / ')
  return (QUAD_INFO.find(([k]) => body.includes(k)) || QUAD_INFO.find(([k]) => occ.includes(k)))?.[1] || body || occ
}

// motors seen from above, props in (Betaflight's default): front right and back left turn anticlockwise
const QUAD_SPIN = { 1: -1, 2: 1, 3: 1, 4: -1 }
// the frame model's stand-ins that our real parts replace
export const STAND_IN = (name) => /^(Motor 2207|Prop 5\.1in):/.test(name) || /\/ (ESC 4in1|ESC MOSFETs|Flight controller F7|MCU|USB-C)/.test(name)
const MOTOR_TOP = 19.5 // where the prop sits on our motor (top of the unibell)

// state: { step, armed, throttle 0..1, picked, onPick, focus (list of RegExp: light these, fade the rest) }
export function createQuadCad({ THREE, scene, camera, controls }) {
  const holder = new THREE.Group()
  holder.rotation.x = -Math.PI / 2
  holder.position.y = 2
  scene.add(holder)
  let live = {}
  const parts = []
  const rotors = [] // { part, bits: [{ o, home, homeQ }], dir }
  let shown = 0
  let speed = 0
  let angle = 0
  let lastStep = -1
  let gone = false
  const signs = []
  const frame = framer(THREE, camera, controls, { fill: 1.95, min: 200 })
  const unpick = clickToPick(THREE, camera, controls.domElement, () => parts, (p) => live.onPick?.(p ? p.name : null))
  const z = new THREE.Vector3(0, 0, 1)
  const turn = new THREE.Quaternion()

  const addPart = (part) => {
    part.userData.isPart = true
    part.userData.home = part.position.clone()
    part.userData.homeQ = part.quaternion.clone()
    part.userData.moves = quadMoves(part.name)
    ownMaterials(part)
    parts.push(part)
  }

  Promise.all([loadQuad(THREE), ...[MODELS.motor, MODELS.props, MODELS.esc, MODELS.fc].map(loadModel)]).then(([{ quad, extras }, motor, props, esc, fc]) => {
    if (gone) return
    fc.add(extras)
    holder.add(quad)
    const shafts = {}
    for (const group of quad.children) {
      for (const part of [...group.children]) {
        const m = part.name.match(/^Motor 2207:(\d) \/ Shaft/)
        if (m) shafts[m[1]] = part.position.clone()
        if (STAND_IN(part.name)) { part.visible = false; continue }
        addPart(part)
      }
    }
    for (const n of [1, 2, 3, 4]) {
      const at = shafts[n]
      if (!at) continue
      const dir = QUAD_SPIN[n]
      // our motor, turned so its wires run in along the arm
      const m = new THREE.Group()
      m.name = `Motor 2207:${n} / EgireRobotics 2207 motor`
      const body = motor.clone(true)
      m.add(body)
      m.position.set(at.x, at.y, 5)
      m.rotation.z = Math.atan2(at.y, at.x)
      holder.add(m)
      addPart(m)
      const bits = body.children.filter((o) => ROTOR.some((r) => o.name.startsWith(r))).map((o) => ({ o, home: o.position.clone(), homeQ: o.quaternion.clone() }))
      rotors.push({ bits, dir })
      // our prop: clockwise on the clockwise motors
      const src = props.children.find((p) => p.name === (dir < 0 ? 'Prop 5143 CW' : 'Prop 5143 CCW'))
      const p = new THREE.Group()
      p.name = `Prop 5.1in:${n} / EgireRobotics 5143 ${dir < 0 ? 'CW' : 'CCW'} prop`
      const blade = src.clone(true)
      blade.position.set(0, 0, 0.6)
      p.add(blade)
      p.position.set(at.x, at.y, 5 + MOTOR_TOP)
      p.rotation.z = n * 0.7
      p.userData.spinDir = dir
      holder.add(p)
      addPart(p)
      const s = label(THREE, dir > 0 ? '↺ CCW' : '↻ CW', { color: dir > 0 ? '#7cc4ff' : '#ffb26b' })
      s.position.set(at.x, at.y, 64)
      s.visible = false
      holder.add(s)
      signs.push(s)
    }
    // our boards, in the frame's stack, connector to the front (+x), as the ESC's README asks
    for (const [model, name, height] of [[esc, 'Stack - ESC + FC + VTX:1 / ER60 4-in-1 ESC', 9], [fc, 'Stack - ESC + FC + VTX:1 / ER-H7 Flight controller', 18]]) {
      const b = new THREE.Group()
      b.name = name
      b.add(mergeByMaterial(THREE, model)) // one mesh a surface, so 900 small bodies do not slow the picture down
      b.position.set(0, 0, height)
      b.rotation.z = -Math.PI / 2
      holder.add(b)
      addPart(b)
    }
  }).catch(() => live.onError?.())

  return {
    update(state, seconds, dt) {
      live = state
      if (!parts.length) return
      const target = state.step
      if (lastStep === -1) shown = target
      if (target !== lastStep) { frame.again(); lastStep = target }
      shown += Math.sign(target - shown) * Math.min(Math.abs(target - shown), dt * (Math.abs(target - shown) > 2 ? 4 : 1.2))
      const done = shown > QUAD_STEPS.length - 1.05
      const want = state.armed && done ? 0.6 + 7 * (state.throttle ?? 0.3) : 0
      speed += (want - speed) * Math.min(1, dt * 2)
      angle = (angle + dt * TAU * speed) % TAU
      const current = QUAD_STEPS[target]
      const focus = state.focus?.length ? state.focus : null
      for (const part of parts) {
        const { home, homeQ, moves, spinDir } = part.userData
        const p = home.clone()
        for (const [step, [dx, dy, dz]] of moves) {
          const left = 1 - ease(shown - (step - 1))
          p.x += dx * left
          p.y += dy * left
          p.z += dz * left
        }
        part.position.copy(p)
        if (spinDir) part.quaternion.setFromAxisAngle(z, angle * spinDir).multiply(homeQ)
        const [occ, body] = part.name.split(' / ')
        const lit = focus ? focus.some((r) => r.test(part.name)) : target > 0 && !state.armed && current.parts.some((n) => occ.startsWith(n) || body.startsWith(n))
        const isPicked = state.picked === part.name
        glow(part, isPicked ? '#3fa7ff' : '#ff8a1f', isPicked ? 0.55 : lit ? 0.3 + 0.15 * Math.sin(seconds * 5) : 0)
        fade(part, focus && !lit && !isPicked ? 0.16 : 1)
      }
      // the rotors of our motors turn with their props
      for (const { bits, dir } of rotors) {
        turn.setFromAxisAngle(z, angle * dir)
        for (const { o, home, homeQ } of bits) {
          o.position.copy(home).applyQuaternion(turn)
          o.quaternion.copy(turn).multiply(homeQ)
        }
      }
      for (const s of signs) s.visible = speed > 0.3
      frame.update(holder, dt)
    },
    dispose() {
      gone = true
      unpick()
      frame.dispose()
    },
  }
}

// ------------------------------------------------------------------ the 5143 props, CW and CCW
// state: { speed (turns a second, slowed right down), air, picked, onPick }
export function createPropsCad({ THREE, scene, camera, controls }) {
  const holder = new THREE.Group()
  holder.rotation.x = -Math.PI / 2
  holder.position.y = 60
  scene.add(holder)
  let live = {}
  let parts = []
  let angle = 0
  let gone = false
  const unpick = clickToPick(THREE, camera, controls.domElement, () => parts, (p) => live.onPick?.(p ? p.name : null))
  const z = new THREE.Vector3(0, 0, 1)
  const SPACING = 78
  const DIR = { 'Prop 5143 CW': -1, 'Prop 5143 CCW': 1 } // seen from above: clockwise is a negative turn about +Z

  // air: dots pushed down through each disc
  const dotGeo = new THREE.SphereGeometry(1.1, 6, 4)
  const dotMat = new THREE.MeshBasicMaterial({ color: 0x9fd2ff, transparent: true, opacity: 0.7 })
  const air = new THREE.InstancedMesh(dotGeo, dotMat, 160)
  const dots = Array.from({ length: 160 }, (_, i) => ({
    side: i % 2 ? 1 : -1,
    r: 14 + Math.sqrt(Math.random()) * 46,
    a: Math.random() * TAU,
    z: Math.random() * -70,
  }))
  holder.add(air)
  const m4 = new THREE.Matrix4()

  for (const [text, x, colour] of [['↻ CW', -SPACING, '#ffb26b'], ['↺ CCW', SPACING, '#7cc4ff']]) {
    const s = label(THREE, text, { color: colour })
    s.position.set(x, 0, 26)
    holder.add(s)
  }

  loadModel(MODELS.props).then((model) => {
    if (gone) return
    holder.add(model)
    parts = [...model.children]
    parts.forEach((part) => {
      part.userData.isPart = true
      part.position.x = DIR[part.name] < 0 ? -SPACING : SPACING
      part.userData.homeQ = part.quaternion.clone()
      ownMaterials(part)
    })
  }).catch(() => live.onError?.())

  return {
    update(state, seconds, dt) {
      live = state
      const speed = state.speed ?? 0.3
      angle = (angle + dt * TAU * speed) % TAU
      for (const part of parts) {
        part.quaternion.setFromAxisAngle(z, angle * DIR[part.name]).multiply(part.userData.homeQ)
        glow(part, '#3fa7ff', state.picked === part.name ? 0.5 : 0)
      }
      air.visible = state.air !== false && speed > 0.02
      dots.forEach((d, i) => {
        d.z -= dt * (20 + 160 * speed)
        d.a += dt * TAU * speed * 0.15 * (d.side > 0 ? 1 : -1) // the air swirls a little with its prop
        if (d.z < -80) { d.z = -2; d.r = 14 + Math.sqrt(Math.random()) * 46 }
        m4.makeTranslation(d.side * SPACING + Math.cos(d.a) * d.r * (1 + d.z / 260), Math.sin(d.a) * d.r * (1 + d.z / 260), d.z)
        air.setMatrixAt(i, m4)
      })
      air.instanceMatrix.needsUpdate = true
    },
    dispose() {
      gone = true
      unpick()
    },
  }
}
