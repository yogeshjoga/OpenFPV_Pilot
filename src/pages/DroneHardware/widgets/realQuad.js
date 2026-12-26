// The company's own 5-inch drone for any three.js scene: our frame, 2207 motors and 5143 propellers, from the real CAD files.
// It faces +x (the nose), +y is up and +z is on its right, in millimetres. The group's origin is the middle of the stack, close to
// the centre of gravity, so a scene can tilt the group and the drone turns about the right point.
// The files load in the background: the group is there at once and fills up a moment later.
//
// Motors are always in the order front right, front left, rear right, rear left, as in physics.js.
import { ROTOR } from './cadScenes.js'
import { MODELS, loadModel, warm } from './models.js'
import { loadQuad } from './realParts.js'

warm([MODELS.quad, MODELS.parts, MODELS.motor, MODELS.props]) // a page that uses this drone fetches it at once, not when the scene comes near

export const ARM = 120 // from the centre to a motor, mm
const SIDE = ARM / Math.SQRT2
const STACK = 18 // height of the middle of the stack above the bottom plate
const MOTOR_AT = 5
const PROP_AT = 25
// front right and rear left turn anticlockwise seen from above (Betaflight's normal setting, propellers turning inwards)
export const SPOTS = [{ x: SIDE, y: -SIDE, dir: 1 }, { x: SIDE, y: SIDE, dir: -1 }, { x: -SIDE, y: -SIDE, dir: -1 }, { x: -SIDE, y: SIDE, dir: 1 }]

// which group of parts a part of the frame model belongs to
export function groupOf(name) {
  if (/^Battery/.test(name)) return 'battery'
  if (/^Motor leads/.test(name)) return 'motor'
  if (/^(Stack|Power lead)/.test(name) && !/Video transmitter/.test(name)) return 'frame'
  if (/^(FPV Camera|VTX Antenna|Receiver)|Video transmitter/.test(name)) return 'video'
  return 'frame'
}
const STAND_IN = /^(Motor 2207|Prop 5\.1in):/

export function createRealQuad(THREE, { arm = ARM, blur = 0.12 } = {}) {
  const k = arm / ARM
  const group = new THREE.Group()
  const model = new THREE.Group() // the CAD files have z up
  model.rotation.x = -Math.PI / 2
  model.scale.setScalar(k)
  group.add(model)
  const sets = { frame: [], motor: [], prop: [], battery: [], video: [] }
  const rotorY = (PROP_AT - STACK) * k
  const motorPositions = SPOTS.map((s) => new THREE.Vector3(s.x * k, rotorY, -s.y * k))
  const rotors = SPOTS.map((s) => {
    const node = new THREE.Group() // the propeller and the bell of the motor, which turn together
    node.position.set(s.x, s.y, MOTOR_AT - STACK)
    model.add(node)
    const disc = new THREE.Mesh(new THREE.CircleGeometry(64.8, 48), new THREE.MeshBasicMaterial({ color: 0x9fc4ee, transparent: true, opacity: blur, depthWrite: false, side: THREE.DoubleSide }))
    disc.position.set(s.x, s.y, PROP_AT - STACK + 3)
    model.add(disc)
    sets.prop.push(disc)
    return { node, dir: s.dir, disc }
  })
  let batteryX = 0
  let wanted = null
  let onReady = null
  let ready = false

  const show = (names) => {
    wanted = names
    if (names) for (const [set, parts] of Object.entries(sets)) for (const p of parts) p.visible = set === 'frame' || names.includes(set)
  }
  const placeBattery = () => { for (const p of sets.battery) p.position.x = p.userData.homeX + batteryX }

  Promise.all([loadQuad(THREE, { lite: true }), loadModel(MODELS.motor), loadModel(MODELS.props)]).then(([{ quad: frame }, motor, props]) => {
    for (const set of [...frame.children]) {
      for (const part of [...set.children]) {
        if (STAND_IN.test(part.name)) continue
        part.position.z -= STACK
        part.userData.homeX = part.position.x
        sets[groupOf(part.name)].push(part)
        model.add(part)
      }
    }
    SPOTS.forEach((s, i) => {
      const body = motor.clone(true)
      const fixed = new THREE.Group()
      for (const o of [...body.children]) (ROTOR.some((r) => o.name.startsWith(r)) ? rotors[i].node : fixed).add(o)
      fixed.position.set(s.x, s.y, MOTOR_AT - STACK)
      fixed.rotation.z = Math.atan2(s.y, s.x)
      model.add(fixed)
      sets.motor.push(fixed, ...rotors[i].node.children)
      const blade = props.children.find((p) => p.name === (s.dir < 0 ? 'Prop 5143 CW' : 'Prop 5143 CCW')).clone(true)
      blade.position.set(0, 0, PROP_AT - MOTOR_AT + 0.1)
      blade.rotation.z = i * 0.7
      rotors[i].node.add(blade)
      sets.prop.push(blade)
    })
    show(wanted)
    placeBattery()
    ready = true
    onReady?.()
  }).catch(() => {}) // without the model the arrows and the air still explain the lesson

  const turn = (i, rate, dt) => { rotors[i].node.rotation.z += rotors[i].dir * rate * dt }
  return {
    group, motorPositions, arm, rotorY,
    rotorR: 64.8 * k,
    props: rotors,
    whenReady(f) { if (ready) f(); else onReady = f },
    // shows only the named groups of parts: 'motor', 'prop', 'battery', 'video' (the frame always stays)
    show,
    // slides the battery along the nose (+x), in the scene's millimetres
    shiftBattery(x) { batteryX = x / k; placeBattery() },
    spin(dt, rate) { rotors.forEach((_, i) => turn(i, rate, dt)) },
    // each propeller at its own rate
    spinEach(dt, rates) { rotors.forEach((_, i) => turn(i, rates[i], dt)) },
  }
}
