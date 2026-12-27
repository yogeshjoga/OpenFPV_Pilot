// The realistic parts of our 5-inch drone: the frame, camera, video transmitter, antenna, receiver, battery, strap, plugs, capacitor,
// GPS, wires. They were modelled in Blender (teaching/3d-library/scripts/webparts5.py) in millimetres, in the place each one has on the
// drone. The first frame and its plain boxes stay in nazgul5-quad.glb; of that file only the seats of the motors and propellers are used.
import { MODELS, copyOf, loadMade, loadModel } from './models.js'
import { weaveTexture } from './drawing.js'

// const BOXES = /^(Battery|Receiver|FPV Camera|VTX Antenna)|\/ (Camera side plate|VTX )/   // the first frame, one plate with its arms
// const BOARDS = /\/ (ESC 4in1|ESC MOSFETs|Flight controller F7|MCU|USB-C)/
const SEATS = /^(Motor 2207|Prop 5\.1in):/
export const BOARD_AT = { esc: 12.5, fc: 21.5 } // height of each board above the underside of the arms, mm (first frame: 9 and 18)

// Printed surfaces: the wrap of the battery, our logo, the top of the receiver. Their points have picture coordinates in the file.
const print = {
  wrap_6s1300: new URL('../../../assets/models/prints/wrap_6s1300.webp', import.meta.url).href,
  wrap_plain: new URL('../../../assets/models/prints/wrap_plain.webp', import.meta.url).href, // without numbers, for packs of another size
  egire_logo: new URL('../../../assets/models/prints/egire_logo.webp', import.meta.url).href,
  elrs_top: new URL('../../../assets/models/prints/elrs_top.webp', import.meta.url).href,
}
const prints = new Map()
export function printOf(THREE, name) {
  if (!prints.has(name)) {
    const t = new THREE.TextureLoader().load(print[name])
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapT = THREE.RepeatWrapping // the wrap closes on itself round the battery
    t.anisotropy = 8
    prints.set(name, t)
  }
  return prints.get(name)
}
function putPrints(THREE, root) {
  root.traverse((o) => {
    const m = o.isMesh && o.material
    if (!m || m.map || !print[m.name] || !o.geometry.attributes.uv) return
    m.map = printOf(THREE, m.name)
    m.color.set(0xffffff)
    if (m.name === 'egire_logo') m.alphaTest = 0.45
    m.needsUpdate = true
  })
}

// Prints a weave on carbon and strap surfaces. The files have no picture coordinates, so each point takes them from its own
// place: seen from the side its surface faces.
const WEAVES = { carbon: { mm: 11, repeat: [1, 1] }, nylon: { mm: 9, repeat: [1, 1] } }
export function printWeaves(THREE, root) {
  root.updateMatrixWorld(true)
  const back = root.matrixWorld.clone().invert()
  const maps = {}
  const done = new Set()
  const m = new THREE.Matrix4()
  const turn = new THREE.Matrix3()
  const p = new THREE.Vector3()
  const n = new THREE.Vector3()
  root.traverse((o) => {
    const kind = o.isMesh && WEAVES[o.material.name]
    if (!kind || done.has(o.geometry)) return
    done.add(o.geometry)
    m.multiplyMatrices(back, o.matrixWorld)
    turn.getNormalMatrix(m)
    const at = o.geometry.attributes.position
    const face = o.geometry.attributes.normal
    const uv = new Float32Array(at.count * 2)
    for (let i = 0; i < at.count; i += 1) {
      p.fromBufferAttribute(at, i).applyMatrix4(m)
      n.fromBufferAttribute(face, i).applyMatrix3(turn)
      const [ax, ay, az] = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)]
      const [u, v] = az >= ax && az >= ay ? [p.x, p.y] : ax >= ay ? [p.y, p.z] : [p.x, p.z]
      uv[i * 2] = u / kind.mm
      uv[i * 2 + 1] = v / kind.mm
    }
    o.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
    maps[o.material.name] ??= weaveTexture(THREE, kind.repeat)
    if (!o.material.map) {
      o.material.map = maps[o.material.name]
      if (o.material.name === 'carbon') { o.material.color.set(0x8f949c); o.material.roughness = 0.36; o.material.metalness = 0.15 }
      else o.material.color.multiplyScalar(4)
      o.material.needsUpdate = true
    }
  })
}

// One mesh for each surface instead of hundreds: a circuit board has 600 small bodies, and each would be drawn on its own.
export function mergeByMaterial(THREE, root, wanted = () => true) {
  root.updateMatrixWorld(true)
  const back = root.matrixWorld.clone().invert()
  const lots = new Map()
  root.traverse((o) => {
    if (!o.isMesh || !wanted(o)) return
    if (!lots.has(o.material)) lots.set(o.material, [])
    lots.get(o.material).push(o)
  })
  const group = new THREE.Group()
  const m = new THREE.Matrix4()
  const turn = new THREE.Matrix3()
  const p = new THREE.Vector3()
  for (const [material, meshes] of lots) {
    const points = meshes.reduce((sum, o) => sum + o.geometry.attributes.position.count, 0)
    const corners = meshes.reduce((sum, o) => sum + (o.geometry.index?.count ?? o.geometry.attributes.position.count), 0)
    const position = new Float32Array(points * 3)
    const normal = new Float32Array(points * 3)
    const uv = material.map ? new Float32Array(points * 2) : null
    const index = new Uint32Array(corners)
    let at = 0
    let k = 0
    for (const o of meshes) {
      const { position: ps, normal: ns, uv: us } = o.geometry.attributes
      m.multiplyMatrices(back, o.matrixWorld)
      turn.getNormalMatrix(m)
      for (let i = 0; i < ps.count; i += 1) {
        p.fromBufferAttribute(ps, i).applyMatrix4(m).toArray(position, (at + i) * 3)
        p.fromBufferAttribute(ns, i).applyMatrix3(turn).normalize().toArray(normal, (at + i) * 3)
        if (uv && us) { uv[(at + i) * 2] = us.getX(i); uv[(at + i) * 2 + 1] = us.getY(i) }
      }
      const ix = o.geometry.index
      const count = ix?.count ?? ps.count
      for (let i = 0; i < count; i += 1) { index[k] = at + (ix ? ix.getX(i) : i); k += 1 }
      at += ps.count
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(position, 3))
    g.setAttribute('normal', new THREE.BufferAttribute(normal, 3))
    if (uv) g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
    g.setIndex(new THREE.BufferAttribute(index, 1))
    group.add(new THREE.Mesh(g, material))
  }
  return group
}

// The frame model with the realistic parts in place of the boxes. `lite` also puts light copies of our two boards in the stack,
// for scenes where the drone is small; without it the caller adds the full boards itself.
// Comes back with `extras`: the chips that the flight controller's CAD file leaves out, in the board's own frame.
export const loadQuad = (THREE, { lite = false } = {}) => loadMade(lite ? 'light drone' : 'drone', () => buildQuad(THREE, lite), ({ quad, extras }) => {
  const surfaces = new Map()
  return { quad: copyOf(quad, surfaces), extras: copyOf(extras, surfaces) }
})

async function buildQuad(THREE, lite) {
  const [quad, parts] = await Promise.all([loadModel(MODELS.quad), loadModel(MODELS.parts)])
  for (const group of quad.children) {
    // for (const part of [...group.children]) if (BOXES.test(part.name) || (lite && BOARDS.test(part.name))) group.remove(part)
    for (const part of [...group.children]) if (!SEATS.test(part.name)) group.remove(part)
  }
  const real = new THREE.Group()
  real.name = 'Realistic parts'
  quad.add(real)
  const named = Object.fromEntries(parts.children.map((p) => [p.name, p]))
  const { 'FC extras': extras, 'Lite ESC': esc, 'Lite FC': fc, ...seated } = named
  real.add(...Object.values(seated))
  if (lite) {
    fc.add(extras)
    for (const [model, name, height] of [[esc, 'ER60 4-in-1 ESC', BOARD_AT.esc], [fc, 'ER-H7 Flight controller', BOARD_AT.fc]]) {
      const board = mergeByMaterial(THREE, model)
      board.name = `Stack - ESC + FC + VTX:1 / ${name}`
      board.position.z = height
      board.rotation.z = -Math.PI / 2
      real.add(board)
    }
  }
  printWeaves(THREE, quad)
  putPrints(THREE, quad)
  return { quad, extras }
}
