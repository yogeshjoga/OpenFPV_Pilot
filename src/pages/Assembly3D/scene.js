// The drone building itself: every part flies to its place in the order of steps.js, the camera moves to where the work is, and at
// the end the propellers spin up and the drone lifts off. Everything follows from one number, the time `t`, so it can be played,
// stopped, turned back and dragged to any moment.
import { MODELS, ROTOR, STAND_IN, clickToPick, glow, loadModel, ownMaterials, quadInfoFor } from '../DroneHardware/widgets/cadScenes.js'
import { BOARD_AT, loadQuad, mergeByMaterial } from '../DroneHardware/widgets/realParts.js'
import { label } from '../DroneHardware/widgets/label.js'
import { warm } from '../DroneHardware/widgets/models.js'
import { APART_TAGS, APART_VIEW, FLIGHT, FLY, STEPS, TIMES, TOTAL, apartFor, planFor, stepAt } from './steps.js'

warm([MODELS.parts, MODELS.quad, MODELS.esc, MODELS.fc, MODELS.motor, MODELS.props]) // fetched as soon as the page opens

const TAU = Math.PI * 2
const RAD = Math.PI / 180
const ARM = 84.85 // a motor's distance from the middle, along x and along y
const MOTORS = { 1: [1, 1, 1], 2: [1, -1, -1], 3: [-1, 1, -1], 4: [-1, -1, 1] } // x, y, and which way it turns (1 = clockwise from above)
const FEET = 4.6 // the frame stands on rubber feet this high
const LAND = 18 // height of the drone's middle, about which it tilts
const settle = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - (1 - x) ** 3)
const soft = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))

// state: { t (seconds, moved on by the scene while it plays), playing, until, apart, onStep, onStop, onPick, bar }
export function createAssembly({ THREE, scene, camera, controls }) {
  const drone = new THREE.Group() // tilts in flight about its middle
  const model = new THREE.Group() // the models have z up
  model.rotation.x = -Math.PI / 2
  model.position.y = -LAND
  drone.add(model)
  scene.add(drone)
  const parts = []
  const rotors = []
  const tags = STEPS.map(() => [])
  const apartTags = []
  let live = {}
  let gone = false
  let apart = 0
  let spin = 0
  let told = -1
  let own = false // the viewer has taken the camera
  let viewStep = -1
  const look = new THREE.Vector3(0, 10, 0)
  const now = { turn: 60, up: 26, far: 620, at: new THREE.Vector3(0, 10, 0) }
  const takeOver = () => { own = true }
  controls.addEventListener('start', takeOver)
  const unpick = clickToPick(THREE, camera, controls.domElement, () => parts, (p) => live.onPick?.(p ? p.name : null))

  const add = (part, name = part.name, home = [part.position.x, part.position.y]) => {
    const plan = planFor(name)
    if (!plan) return null
    part.name = name
    part.userData.isPart = true
    part.userData.home = part.position.clone()
    part.userData.homeQ = part.quaternion.clone()
    part.userData.plan = plan
    part.userData.apart = apartFor(name, home)
    ownMaterials(part)
    part.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } })
    model.add(part)
    parts.push(part)
    return part
  }

  // a name and the line from it to its part
  const tag = ([text, at, off], list) => {
    const g = new THREE.Group()
    const from = new THREE.Vector3(...at)
    const to = from.clone().add(new THREE.Vector3(...off))
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([from, to]), new THREE.LineBasicMaterial({ color: 0x24324a, depthTest: false, transparent: true, opacity: 0.75 })))
    const dot = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 8), new THREE.MeshBasicMaterial({ color: 0xf07a1a, depthTest: false, transparent: true }))
    dot.position.copy(from)
    const name = label(THREE, text)
    name.position.copy(to)
    g.add(dot, name)
    g.children.forEach((o) => { o.renderOrder = 9 })
    name.renderOrder = 10
    g.visible = false
    model.add(g)
    list.push(g)
  }

  Promise.all([loadQuad(THREE), ...[MODELS.motor, MODELS.props, MODELS.esc, MODELS.fc].map(loadModel)]).then(([{ quad, extras }, motor, props, esc, fc]) => {
    if (gone) return
    for (const group of [...quad.children]) for (const part of [...group.children]) {
      if (STAND_IN(part.name)) continue // the frame file's simple motors, propellers and boards; ours come below
      const wires = part.name.match(/^Motor leads:(\d)/) ?? part.name.match(/^Frame.*Arm (?:guard )?\((\d)\)/) // they move out along their own arm
      add(part, part.name, wires ? [[-1, -1], [1, -1], [-1, 1], [1, 1]][wires[1] - 1] : [0, 0])
    }
    fc.add(extras)
    for (const [file, name, z] of [[esc, 'Stack / ER60 4-in-1 ESC', BOARD_AT.esc], [fc, 'Stack / ER-H7 Flight controller', BOARD_AT.fc]]) {
      const board = mergeByMaterial(THREE, file)
      board.position.z = z
      board.rotation.z = -Math.PI / 2
      add(board, name)
    }
    const turns = (o) => { let p = o; while (p.parent && p.parent !== motor) p = p.parent; return p.name }
    const still = mergeByMaterial(THREE, motor, (o) => !ROTOR.some((r) => turns(o).startsWith(r)))
    const bell = mergeByMaterial(THREE, motor, (o) => { const n = turns(o); return ROTOR.some((r) => n.startsWith(r)) && !n.startsWith('Prop Nut') })
    const nut = mergeByMaterial(THREE, motor, (o) => turns(o).startsWith('Prop Nut'))
    for (const [n, [sx, sy, clockwise]] of Object.entries(MOTORS)) {
      const at = [sx * ARM, sy * ARM]
      const m = new THREE.Group()
      const turning = bell.clone(true)
      m.add(still.clone(true), turning)
      m.position.set(...at, 5)
      m.rotation.z = Math.atan2(sy, sx)
      add(m, `Motor 2207:${n} / EgireRobotics 2207 motor`)
      const p = new THREE.Group()
      const blade = props.children.find((o) => o.name === (clockwise > 0 ? 'Prop 5143 CW' : 'Prop 5143 CCW')).clone(true)
      blade.position.set(0, 0, 0.6)
      const blades = new THREE.Group()
      blades.add(blade)
      p.add(blades)
      p.position.set(...at, 24.5)
      p.rotation.z = n * 0.7
      add(p, `Prop 5.1in:${n} / EgireRobotics 5143 ${clockwise > 0 ? 'CW' : 'CCW'} prop`)
      const lock = nut.clone(true)
      const screw = new THREE.Group()
      screw.add(lock)
      screw.position.set(...at, 5)
      add(screw, `Nut:${n}`)
      const disc = new THREE.Mesh(new THREE.CircleGeometry(64.8, 64), new THREE.MeshBasicMaterial({ color: 0xc23a2a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }))
      disc.position.set(...at, 28)
      model.add(disc)
      rotors.push({ turning: [turning, blades, lock], blades, disc, dir: -clockwise })
    }
    // on a phone, held upright, there is room above and below the drone and none beside it
    const tall = controls.domElement.clientHeight > controls.domElement.clientWidth
    STEPS.forEach((s, i) => s.tags.forEach(([text, at, [x, y, z]]) => tag([text, at, tall ? [x, y, z < 0 ? z - 30 : z + 38] : [x, y, z]], tags[i])))
    // seen from where the camera stands, the names of the open drone stand in two columns beside it
    const side = [-Math.sin(APART_VIEW.turn * RAD), Math.cos(APART_VIEW.turn * RAD)]
    for (const [text, at, x, dz = 0] of APART_TAGS) tag([text, at, [side[0] * x - at[0], side[1] * x - at[1], dz]], apartTags)
    live.onReady?.()
  }).catch((problem) => { console.error('Assembly:', problem); live.onError?.() })

  const place = (part, t, seconds) => {
    const { home, homeQ, plan, apart: out } = part.userData
    const u = (t - plan.start) / FLY
    part.visible = u > 0
    if (!part.visible) return
    const left = 1 - settle(u)
    part.position.set(home.x + plan.from[0] * left + out[0] * apart, home.y + plan.from[1] * left + out[1] * apart, home.z + plan.from[2] * left + out[2] * apart)
    part.quaternion.copy(homeQ)
    if (/^Nut/.test(part.name)) part.rotation.z += left * 14 // a nut winds itself down
    else if (left > 0.001) part.rotateY(left * 0.35)
    const lit = live.picked === part.name
    if (lit || part.userData.lit) glow(part, '#2f8fff', lit ? 0.35 + 0.12 * Math.sin(seconds * 5) : 0)
    part.userData.lit = lit
  }

  const spherical = new THREE.Vector3()
  return {
    update(state, seconds, dt) {
      live = state
      if (!parts.length) return
      if (state.playing) {
        state.t = Math.min(state.t + dt * (state.speed ?? 1), state.until ?? TOTAL)
        if (state.t >= (state.until ?? TOTAL) - 1e-6) { state.playing = false; state.onStop?.() }
      }
      const t = state.t
      const step = stepAt(t)
      if (step !== told) { told = step; state.onStep?.(step) }
      if (state.bar) state.bar.style.transform = `scaleX(${t / TOTAL})`
      apart += (Number(Boolean(state.apart)) - apart) * (1 - Math.exp(-dt * 3.2))
      if (apart < 0.001 && !state.apart) apart = 0

      // the flight: propellers first, then up, then a slow figure in the air
      const air = step === FLIGHT ? t - TIMES[FLIGHT].from : -1
      const flying = air >= 0 && !state.apart
      spin += ((flying ? 1 : 0) - spin) * (1 - Math.exp(-dt * (flying ? 1.6 : 4)))
      const lift = flying ? soft((air - 2) / 3.2) : 0
      const stay = Math.max(0, seconds) // keeps moving when the clock of the build has run out
      drone.position.set(lift * Math.sin(stay * 0.7) * 16, LAND + FEET + lift * (92 + 7 * Math.sin(stay * 1.6)) + apart * 34, lift * Math.sin(stay * 0.52) * 14)
      drone.rotation.set(lift * Math.cos(stay * 0.52) * 0.07, lift * Math.sin(stay * 0.33) * 0.35, -lift * Math.cos(stay * 0.7) * 0.09)

      for (const part of parts) place(part, t, seconds)
      for (const { turning, blades, disc, dir } of rotors) {
        const step_ = Math.min(dt * spin * 62, 1.1) * dir // under a third of a turn a picture, so the blades never seem to stand still
        for (const o of turning) o.rotation.z = spin > 0.004 ? (o.rotation.z + step_) % TAU : 0
        disc.material.opacity = spin * 0.2
        disc.visible = spin > 0.02
        blades.traverse((o) => { if (o.isMesh) { o.material.opacity = 0.82 - 0.42 * spin; o.material.transparent = true } })
      }
      tags.forEach((list, i) => {
        const shown = i === step && !state.apart && apart < 0.02
        list.forEach((g, k) => { g.visible = shown && t > TIMES[i].from + STEPS[i].parts.reduce((m, p) => Math.max(m, p[2]), 0) + 0.7 + k * 0.12 })
      })
      apartTags.forEach((g) => { g.visible = apart > 0.93 })

      // the camera goes where the work is, unless the viewer has taken it; the next step or a press on Play gives it back
      if (viewStep !== step || state.regain) { viewStep = step; own = own && !state.playing && !state.regain; state.regain = false }
      const v = state.apart ? APART_VIEW : STEPS[step].view
      const k = 1 - Math.exp(-dt * 1.7)
      const sway = state.playing || flying ? Math.sin(seconds * 0.3) * 7 : 0
      now.turn += (v.turn + sway - now.turn) * k
      now.up += (v.up - now.up) * k
      now.far += (v.far - now.far) * k
      look.set(v.at[0], v.at[2] + FEET + lift * 40, -v.at[1])
      now.at.lerp(look, k)
      if (!own) {
        const e = now.up * RAD
        const a = now.turn * RAD
        spherical.set(Math.cos(e) * Math.cos(a), Math.sin(e), -Math.cos(e) * Math.sin(a)).multiplyScalar(now.far)
        controls.target.copy(now.at)
        camera.position.copy(now.at).add(spherical)
      }
    },
    dispose() {
      gone = true
      unpick()
      controls.removeEventListener('start', takeOver)
    },
  }
}

export const infoFor = (name) => (/^Nut/.test(name) ? 'Prop nut: M5 with a nylon ring. The ring grips the thread, so vibration cannot undo it.' : quadInfoFor(name))
