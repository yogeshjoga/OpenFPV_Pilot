// Hardware scenes made with the company's own parts: the 2207 motor, the 5143 propeller, the ER60 ESC, the radio and the 5-inch drone.
// They take the same { THREE, scene } as the drawn scenes in scenes.js. Everything is in millimetres unless a scene says otherwise.
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { CELL_VOLTS, COMMUTATION } from '../hardware.js'
import { MODELS, ROTOR, glow, loadModel, ownMaterials } from './cadScenes.js'
import { flowWire, groundShadow, label, weaveTexture } from './drawing.js'
import { createRealQuad } from './realQuad.js'

const TAU = Math.PI * 2
const HOT = '#ff4a1a'

// The motor with its propeller, standing on the origin with y up. `turn` holds everything that spins.
function realMotor(THREE) {
  const group = new THREE.Group()
  const model = new THREE.Group() // the CAD files have z up
  model.rotation.x = -Math.PI / 2
  group.add(model)
  const turn = new THREE.Group()
  model.add(turn)
  const disc = new THREE.Mesh(new THREE.CircleGeometry(64.8, 64), new THREE.MeshBasicMaterial({ color: 0x9fc4ee, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide }))
  disc.position.z = 23
  model.add(disc)
  const warm = []
  Promise.all([MODELS.motor, MODELS.props].map(loadModel)).then(([motor, props]) => {
    for (const part of [...motor.children]) {
      if (/^(Screw|Phase Wires)/.test(part.name)) continue // each scene draws its own wires
      ;(ROTOR.some((r) => part.name.startsWith(r)) ? turn : model).add(part)
      if (/^(Stator|Bell)$/.test(part.name)) { ownMaterials(part); warm.push(part) }
    }
    const blades = props.children.find((p) => p.name === 'Prop 5143 CCW')
    blades.position.set(0, 0, 20.1)
    turn.add(blades)
  }).catch(() => {}) // without the files the rest of the scene and the numbers still explain the lesson
  return {
    group,
    spin(angle) { turn.rotation.z += angle },
    heat(amount) { for (const part of warm) glow(part, HOT, amount * (part.name === 'Bell' ? 0.1 : 0.9)) },
  }
}

// ---------------------------------------------------------------------------------------------------------------
// one frame arm with its motor and propeller. The arm bends and shakes in slow motion, and the motor glows when the shaking is dangerous.
// state: { swing (how far the tip moves, in mm), thick (mm), spin (radians a second), glow (0 to 1), paused }
// ---------------------------------------------------------------------------------------------------------------
export function createArm({ THREE, scene }) {
  const L = 100 // from the clamp to the middle of the motor
  const weave = weaveTexture(THREE, [1 / 12, 1 / 12]) // an extruded shape is textured in millimetres
  const carbon = new THREE.MeshStandardMaterial({ map: weave, roughness: 0.42, metalness: 0.2 })
  const steel = new THREE.MeshStandardMaterial({ color: 0xaab1bb, metalness: 0.95, roughness: 0.3 })

  // the middle of the frame: two plates with the arm between them, held by four screws
  const plate = new THREE.BoxGeometry(44, 3, 52)
  const plateWeave = weaveTexture(THREE, [1.8, 2.1])
  const plateMat = new THREE.MeshStandardMaterial({ map: plateWeave, roughness: 0.42, metalness: 0.2 })
  const top = new THREE.Mesh(plate, plateMat)
  const bottom = new THREE.Mesh(plate, plateMat)
  scene.add(top, bottom)
  const heads = [[-36, -18], [-36, 18], [-8, -18], [-8, 18]].map(([x, z]) => {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 2.4, 20), steel)
    head.position.set(x, 0, z)
    scene.add(head)
    return head
  })
  const post = new THREE.Mesh(new RoundedBoxGeometry(26, 46, 30, 3, 2), new THREE.MeshStandardMaterial({ color: 0x4b5360, roughness: 0.75 }))
  scene.add(post)

  // the outline of the arm from above: it narrows towards the motor and ends in a round pad. Points every 2.5 mm let it bend smoothly
  const outline = []
  const PAD = 16
  const half = (x) => 9 - 3 * Math.max(0, x / L)
  const join = L - Math.sqrt(PAD ** 2 - 6.6 ** 2)
  for (let x = -40; x < join; x += 2.5) outline.push([x, half(x)])
  const from = Math.asin(6.6 / PAD)
  for (let i = 0; i <= 24; i += 1) { const a = Math.PI - from - (i / 24) * (TAU - 2 * from); outline.push([L + PAD * Math.cos(a), PAD * Math.sin(a)]) }
  for (let x = join - 0.01; x > -40; x -= 2.5) outline.push([x, -half(x)])
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)))

  let thickNow = 0
  let arm = null
  let base = null
  const build = (thick) => {
    if (arm) { scene.remove(arm); arm.geometry.dispose() }
    const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false })
    geo.rotateX(-Math.PI / 2)
    geo.translate(0, -thick / 2, 0)
    base = geo.attributes.position.array.slice()
    arm = new THREE.Mesh(geo, carbon)
    scene.add(arm)
    top.position.set(-22, thick / 2 + 1.5, 0)
    bottom.position.set(-22, -thick / 2 - 1.5, 0)
    heads.forEach((h) => { h.position.y = thick / 2 + 4 })
    post.position.set(-22, -thick / 2 - 26, 0)
    thickNow = thick
  }
  const drop = (x, tip) => { const u = Math.max(0, x / L); return (tip * (3 * u * u - u * u * u)) / 2 }

  const motor = realMotor(THREE)
  scene.add(motor.group)
  const tags = [['frame arm', 42, -20, 12], ['motor', L, 0, 0]].map(([text, x, y, z]) => { const s = label(THREE, text); s.position.set(x, y, z); scene.add(s); return s })

  return {
    update(state, seconds, dt) {
      if (thickNow !== state.thick) build(state.thick)
      const tip = state.swing * Math.sin(TAU * 2.2 * seconds)
      const pos = arm.geometry.attributes.position
      for (let k = 0; k < pos.count; k += 1) pos.array[k * 3 + 1] = base[k * 3 + 1] - drop(base[k * 3], tip)
      pos.needsUpdate = true
      arm.geometry.computeVertexNormals()
      motor.group.position.set(L, -tip + state.thick / 2, 0)
      motor.group.rotation.z = Math.atan((-1.5 * tip) / L)
      motor.spin(state.paused ? 0 : dt * state.spin)
      motor.heat(state.glow)
      tags[1].position.y = 52 - tip
    },
    dispose() { weave.dispose(); plateWeave.dispose() },
  }
}

// ---------------------------------------------------------------------------------------------------------------
// the power chain at its true scale: a LiPo battery, the ER60 ESC and one motor, joined by wires. Light moving along a wire is current.
// state: { cells, current (1 = a 4S pack's current), glow (0 to 1 heat), spin (radians a second), phase: { from, to }, paused }
// ---------------------------------------------------------------------------------------------------------------
const CELL = 7.4 // thickness of one cell
const PHASES = [0xf5a524, 0x3e8ef7, 0xe5484d]

function battery(THREE, cells) {
  const g = new THREE.Group()
  const h = cells * CELL
  const foil = [0xa4acb6, 0x8a929d].map((color) => new THREE.MeshStandardMaterial({ color, metalness: 0.55, roughness: 0.42 }))
  const cell = new RoundedBoxGeometry(74, CELL - 0.5, 36, 3, 1.8)
  for (let i = 0; i < cells; i += 1) {
    const m = new THREE.Mesh(cell, foil[i % 2])
    m.position.y = CELL * (i + 0.5)
    g.add(m)
  }
  const c = document.createElement('canvas') // the printed sleeve
  c.width = 512
  c.height = Math.round((512 * h) / 38)
  const d = c.getContext('2d')
  d.fillStyle = '#26397a'
  d.fillRect(0, 0, c.width, c.height)
  d.fillStyle = '#f08028'
  d.fillRect(0, c.height - 26, c.width, 26)
  d.fillStyle = '#ffffff'
  d.textAlign = 'center'
  d.textBaseline = 'middle'
  d.font = '700 170px system-ui, sans-serif'
  d.fillText(`${cells}S LiPo`, 256, c.height / 2 - 14, 470)
  const print = new THREE.CanvasTexture(c)
  print.colorSpace = THREE.SRGBColorSpace
  const plain = new THREE.MeshStandardMaterial({ color: 0x26397a, roughness: 0.5 })
  const printed = new THREE.MeshStandardMaterial({ map: print, roughness: 0.5 })
  const sleeve = new THREE.Mesh(new THREE.BoxGeometry(38, h + 0.8, 37), [plain, plain, plain, plain, printed, printed])
  sleeve.position.set(-4, h / 2, 0)
  const cap = new THREE.Mesh(new RoundedBoxGeometry(5, h - 2, 33, 3, 1.5), new THREE.MeshStandardMaterial({ color: 0x1b1e23, roughness: 0.7 }))
  cap.position.set(38, h / 2, 0)
  g.add(sleeve, cap)
  return g
}

export function createPowerChain({ THREE, scene }) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z)
  const PACK = -116 // middle of the battery
  const PLUG = -52
  const DECK = 8 // height of the ESC board above the table
  const MOTOR = V(112, 0, 12)

  let cellsNow = 0
  let pack = null
  let leads = []
  const packTag = label(THREE, '')
  scene.add(packTag)
  const free = (o) => { scene.remove(o); o.traverse((k) => { k.geometry?.dispose(); [k.material].flat().forEach((m) => { m?.map?.dispose(); m?.dispose() }) }) }
  const setCells = (cells) => {
    if (pack) free(pack)
    leads.forEach((w) => w.dispose())
    pack = battery(THREE, cells)
    pack.position.x = PACK
    scene.add(pack)
    const h = cells * CELL
    leads = [
      flowWire(THREE, scene, [V(PACK + 39, h * 0.6, 6), V(PACK + 50, h * 0.5, 6), V(PLUG - 14, 8, 4), V(PLUG - 6, 7, 4)], 2, 0xc93636),
      flowWire(THREE, scene, [V(PACK + 39, h * 0.6, -6), V(PACK + 50, h * 0.5, -6), V(PLUG - 14, 8, -4), V(PLUG - 6, 7, -4)], 2, 0x24272d),
    ]
    packTag.write(`Battery: ${cells}S, ${(cells * CELL_VOLTS).toFixed(1)} V`)
    packTag.position.set(PACK, h + 16, 0)
    cellsNow = cells
  }

  // the XT60 plug: two yellow halves
  const plugMat = new THREE.MeshStandardMaterial({ color: 0xe3a71c, roughness: 0.5 })
  for (const side of [-1, 1]) {
    const half = new THREE.Mesh(new RoundedBoxGeometry(7.4, 8, 16, 3, 1.4), plugMat)
    half.position.set(PLUG + side * 4, 7, 0)
    scene.add(half)
  }
  const toBoard = [
    flowWire(THREE, scene, [V(PLUG + 7, 7, 4), V(PLUG + 14, 9, 7), V(-28, 12, 9), V(-19, DECK + 2.6, 9)], 2, 0xc93636),
    flowWire(THREE, scene, [V(PLUG + 7, 7, -4), V(PLUG + 14, 9, -7), V(-28, 12, -6), V(-19, DECK + 2.6, -6)], 2, 0x24272d),
  ]

  // the ESC, turned so that its battery pads face the battery, on four posts
  const board = new THREE.Group()
  board.rotation.set(-Math.PI / 2, 0, -Math.PI / 2)
  board.position.y = DECK
  scene.add(board)
  const switches = []
  loadModel(MODELS.esc).then((model) => {
    board.add(model)
    for (const part of model.children) if (/^Q\d+$/.test(part.name)) { ownMaterials(part); switches.push(part) }
  }).catch(() => {})
  const steel = new THREE.MeshStandardMaterial({ color: 0xaab1bb, metalness: 0.9, roughness: 0.35 })
  const leg = new THREE.CylinderGeometry(2.4, 2.4, DECK, 16)
  for (const x of [-15.25, 15.25]) for (const z of [-15.25, 15.25]) { const m = new THREE.Mesh(leg, steel); m.position.set(x, DECK / 2, z); scene.add(m) }
  const escTag = label(THREE, 'ESC (speed controller)')
  escTag.position.set(0, 42, 0)
  scene.add(escTag)

  const motor = realMotor(THREE)
  motor.group.position.copy(MOTOR)
  scene.add(motor.group)
  const motorTag = label(THREE, 'Motor')
  motorTag.position.set(MOTOR.x, 52, MOTOR.z)
  scene.add(motorTag)

  // the three motor wires, side by side from the pads of motor 2 to the motor
  const phase = PHASES.map((hex, i) => flowWire(THREE, scene, [
    V(1.5 + i * 4.1, DECK + 2.4, 21.5), V(5 + i * 5, DECK + 1, 30 + (2 - i) * 5), V(48, 3, 30 + (2 - i) * 5), V(80, 2.4, 20 + (1 - i) * 4), V(MOTOR.x - 9, 2.4, MOTOR.z + (1 - i) * 2.4),
  ], 1.35, hex))
  const wireTags = ['A', 'B', 'C'].map((t, i) => { const s = label(THREE, `wire ${t}`, { color: ['#ffc46b', '#8cc0ff', '#ff9ea1'][i] }); s.position.set(18 + i * 27, -6, 52); scene.add(s); return s })

  const shades = [[PACK, 0, 96, 56], [0, 0, 66, 66], [MOTOR.x, MOTOR.z, 46, 46], [PLUG, 0, 30, 30]].map(([x, z, w, d]) => groundShadow(THREE, scene, x, z, w, d))
  let run = 0

  return {
    update(state, seconds, dt) {
      if (state.cells !== cellsNow) setCells(state.cells)
      const step = (state.paused ? 0 : dt) * (12 + state.current * 26) // millimetres of light along the wire
      run += step
      for (const pair of [leads, toBoard]) { pair[0].move(step); pair[1].move(-step) } // out on red, back on black
      // the ESC sends the current in on one wire and out on another; the third floats
      const { from, to } = state.phase ?? COMMUTATION[Math.floor(run / 40) % 6]
      phase.forEach((w, i) => {
        const on = 'ABC'[i] === from ? 1 : 'ABC'[i] === to ? -1 : 0
        w.move(on * step)
        w.light(on ? 1 : 0)
        w.dim(!!state.phase && !on)
      })
      wireTags.forEach((t) => { t.visible = !!state.phase })
      switches.forEach((q) => glow(q, HOT, state.glow * 0.9))
      motor.heat(state.glow)
      motor.spin(state.paused ? 0 : dt * state.spin)
    },
    dispose() {
      ;[...leads, ...toBoard, ...phase].forEach((w) => w.dispose())
      shades.forEach((s) => s.dispose())
      pack?.traverse((o) => [o.material].flat().forEach((m) => m?.map?.dispose()))
    },
  }
}

// ---------------------------------------------------------------------------------------------------------------
// a wave going from the radio through a wall to the drone. The radio, the drone, the wall and the length of a radio wave share one scale.
// state: { kind: 'radio' | 'light', through (0 to 1), lambda (length of one wave in mm), wall: 'glass' | 'drywall' | 'brick' | 'concrete' | 'metal', wallColor }
// ---------------------------------------------------------------------------------------------------------------
const SCALE = 0.48 // scene units for each millimetre
const AXIS = 46 // height the wave travels at

function brickTexture(THREE) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#c9c2b8'
  g.fillRect(0, 0, 256, 256)
  for (let r = 0; r < 8; r += 1) for (let k = -1; k < 4; k += 1) {
    g.fillStyle = ['#a8492f', '#b5523b', '#9c432c'][(r * 5 + k * 3 + 6) % 3]
    g.fillRect(k * 72 + (r % 2) * 36 + 3, r * 32 + 3, 66, 26)
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function createWave({ THREE, scene }) {
  // ---- the wave: a smooth line in one upright plane, with a faint sheet between it and the line it travels along
  const X0 = -142
  const X1 = 118
  const N = 900
  const SIDES = 8
  const at = new Float32Array(N * SIDES * 3)
  const out = new Float32Array(N * SIDES * 3)
  const sheetAt = new Float32Array(N * 2 * 3)
  const index = []
  const sheetIndex = []
  for (let i = 0; i < N - 1; i += 1) {
    for (let s = 0; s < SIDES; s += 1) {
      const a = i * SIDES + s
      const b = i * SIDES + ((s + 1) % SIDES)
      index.push(a, b, a + SIDES, b, b + SIDES, a + SIDES)
    }
    sheetIndex.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  }
  const lineGeo = new THREE.BufferGeometry()
  lineGeo.setAttribute('position', new THREE.BufferAttribute(at, 3))
  lineGeo.setAttribute('normal', new THREE.BufferAttribute(out, 3))
  lineGeo.setIndex(index)
  const sheetGeo = new THREE.BufferGeometry()
  sheetGeo.setAttribute('position', new THREE.BufferAttribute(sheetAt, 3))
  sheetGeo.setIndex(sheetIndex)
  const lineMat = new THREE.MeshStandardMaterial({ roughness: 0.4, emissiveIntensity: 0.35 })
  const sheetMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false })
  const line = new THREE.Mesh(lineGeo, lineMat)
  const sheet = new THREE.Mesh(sheetGeo, sheetMat)
  line.frustumCulled = false
  sheet.frustumCulled = false
  const path = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, X1 - X0, 6), new THREE.MeshBasicMaterial({ color: 0x7b8694 }))
  path.rotation.z = Math.PI / 2
  path.position.set((X0 + X1) / 2, AXIS, 0)
  scene.add(sheet, line, path)

  // ---- the wall
  const HALF = 6
  const bricks = brickTexture(THREE)
  const wallMat = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false })
  const wall = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2, 92, 92), wallMat)
  wall.position.y = 46
  wall.renderOrder = 2
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(wall.geometry), new THREE.LineBasicMaterial({ color: 0xdfe5ec, transparent: true, opacity: 0.55 }))
  wall.add(edge)
  scene.add(wall)
  const LOOK = { // [see-through, roughness, metalness]
    glass: [0.28, 0.05, 0], drywall: [0.72, 0.95, 0], brick: [0.8, 0.95, 0], concrete: [0.8, 0.95, 0], metal: [0.95, 0.25, 1],
  }
  let wallNow = ''
  const setWall = (id, color) => {
    const [opacity, roughness, metalness] = LOOK[id]
    Object.assign(wallMat, { opacity, roughness, metalness, map: id === 'brick' ? bricks : null })
    wallMat.color.set(id === 'brick' ? 0xffffff : color)
    wallMat.needsUpdate = true
    wallNow = id
  }

  // ---- who sends and who hears
  const radio = new THREE.Group() // the file has 1 unit = 100 mm, y up and the top edge towards -z
  radio.rotation.order = 'YXZ'
  radio.rotation.set(0.7, -Math.PI / 2 + 0.5, 0)
  radio.scale.setScalar(100 * SCALE)
  radio.position.set(-190, 22, 0)
  scene.add(radio)
  loadModel('/models/radio-controller.glb').then((model) => radio.add(model)).catch(() => {})

  const lamp = new THREE.Group() // a torch, for light
  const black = new THREE.MeshStandardMaterial({ color: 0x2a2f37, metalness: 0.7, roughness: 0.4 })
  const torch = new THREE.Mesh(new THREE.LatheGeometry([[0, -34], [6, -34], [6.5, -32], [6.5, 6], [11, 16], [11, 26], [9.6, 26]].map(([r, y]) => new THREE.Vector2(r, y)), 40), black)
  const lens = new THREE.Mesh(new THREE.CircleGeometry(9.8, 40), new THREE.MeshStandardMaterial({ color: 0xfff3cf, emissive: 0xffd36a, emissiveIntensity: 1.4 }))
  lens.position.y = 25.6
  lens.rotation.x = -Math.PI / 2
  lamp.add(torch, lens)
  lamp.rotation.z = -Math.PI / 2
  lamp.position.set(X0 - 26, AXIS, 0)
  scene.add(lamp)

  const quad = createRealQuad(THREE, { arm: 120 * SCALE })
  quad.group.position.set(184, AXIS, -10)
  quad.group.rotation.y = 0.5
  scene.add(quad.group)
  const shades = [[-190, 90, 90], [0, 44, 124], [184, 150, 150]].map(([x, w, d]) => groundShadow(THREE, scene, x, 0, w, d))

  const sender = label(THREE, 'radio')
  sender.position.set(-190, 84, 0)
  const hearer = label(THREE, 'drone')
  hearer.position.set(184, 88, 0)
  const wallTag = label(THREE, 'wall')
  wallTag.position.set(0, 108, 0)
  scene.add(sender, hearer, wallTag)

  return {
    update(state, seconds, dt) {
      const light = state.kind === 'light'
      if (state.wall !== wallNow) { setWall(state.wall, state.wallColor); wallTag.write(state.wallName) }
      radio.visible = !light
      lamp.visible = light
      sender.write(light ? 'torch' : 'radio')
      sender.position.x = light ? X0 - 30 : -190
      const color = light ? 0xffc24a : 0x4b9dff
      lineMat.color.setHex(color)
      lineMat.emissive.setHex(color)
      sheetMat.color.setHex(color)

      const size = light ? 11 : 27
      const thick = light ? 0.6 : 1.5
      const wave = state.lambda * (light ? 1 : SCALE)
      const k = TAU / wave
      const loss = Math.log(Math.max(state.through, 0.0005)) // strength falls away evenly inside the wall
      for (let i = 0; i < N; i += 1) {
        const x = X0 + (i / (N - 1)) * (X1 - X0)
        const inWall = Math.min(1, Math.max(0, (x + HALF) / (HALF * 2)))
        const start = Math.min(1, (x - X0) / 14) // it grows out of the sender
        const amp = size * start * Math.exp(loss * inWall)
        const ph = k * (x - 40 * seconds)
        const y = amp * Math.sin(ph)
        const slope = amp * k * Math.cos(ph)
        const long = Math.hypot(1, slope)
        const r = amp < 0.4 ? 0 : thick // nothing left: no line
        for (let s = 0; s < SIDES; s += 1) {
          const a = (s / SIDES) * TAU
          const n = Math.cos(a)
          const j = (i * SIDES + s) * 3
          out[j] = (-slope / long) * n
          out[j + 1] = n / long
          out[j + 2] = Math.sin(a)
          at[j] = x + out[j] * r
          at[j + 1] = AXIS + y + out[j + 1] * r
          at[j + 2] = out[j + 2] * r
        }
        const j = i * 6
        sheetAt[j] = x
        sheetAt[j + 1] = AXIS
        sheetAt[j + 3] = x
        sheetAt[j + 4] = AXIS + y
      }
      lineGeo.attributes.position.needsUpdate = true
      lineGeo.attributes.normal.needsUpdate = true
      sheetGeo.attributes.position.needsUpdate = true
      quad.group.position.y = AXIS + 1.5 * Math.sin(seconds * 1.6)
      quad.spin(state.paused ? 0 : dt, 22)
    },
    dispose() {
      bricks.dispose()
      shades.forEach((s) => s.dispose())
    },
  }
}
