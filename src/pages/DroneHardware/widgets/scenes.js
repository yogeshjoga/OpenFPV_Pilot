// The 3D scenes for the hardware lessons. Each `create...` takes { THREE, scene, camera, controls } and returns { update(state, seconds, dt), dispose() }.
// Units are about a millimetre. x runs along the part, y is up. The scenes made with our real motor, ESC and drone are in partScenes.js.

import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { flowWire, groundShadow, label, weaveTexture } from './drawing.js'

const TAU = Math.PI * 2

// an arrow whose tip is at the origin and which points down the -y axis
function makeArrow(THREE, color, length = 22) {
  const g = new THREE.Group()
  const mat = new THREE.MeshBasicMaterial({ color })
  const cone = new THREE.Mesh(new THREE.ConeGeometry(3.6, 8, 14), mat)
  cone.rotation.x = Math.PI
  cone.position.y = 4
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, length - 8, 10), mat)
  shaft.position.y = 8 + (length - 8) / 2
  g.add(cone, shaft)
  return g
}

const drop = (u, tip) => (u < 0 ? 0 : (tip * (3 * u * u - u * u * u)) / 2)

// ---------------------------------------------------------------------------------------------------------------
// strips held in a bench clamp, pushed at the tip: thickness, material, bending and snapping
// state: { beams: [{ name, material: 'carbon' | 'aluminium', thick, tip, load, broken }] }   tip in mm (as drawn), broken from 0 to 1
// ---------------------------------------------------------------------------------------------------------------
export function createBeams({ THREE, scene }) {
  const L = 100
  const W = 20
  const weave = weaveTexture(THREE, [5, 0.8])
  const mats = {
    carbon: new THREE.MeshStandardMaterial({ map: weave, color: 0xffffff, roughness: 0.45, metalness: 0.25 }),
    aluminium: new THREE.MeshStandardMaterial({ color: 0xc9ced6, roughness: 0.28, metalness: 1 }),
  }
  // the clamp: two steel jaws, three bolts and a stand on the floor
  const HOLD = 26 // how much of a strip is between the jaws
  const FLOOR = -66
  const painted = new THREE.MeshStandardMaterial({ color: 0x4b5665, roughness: 0.55, metalness: 0.35 })
  const bright = new THREE.MeshStandardMaterial({ color: 0xb9c0ca, roughness: 0.3, metalness: 0.95 })
  const jaw = new RoundedBoxGeometry(HOLD, 13, 92, 3, 1.6)
  const upper = new THREE.Mesh(jaw, painted)
  const lower = new THREE.Mesh(jaw, painted)
  const bolts = [-38, 0, 38].map((z) => {
    const bolt = new THREE.Group()
    const head = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 4, 6), bright)
    const washer = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.2, 1, 28), bright)
    head.position.y = 3
    washer.position.y = 0.5
    bolt.add(head, washer)
    bolt.position.set(-HOLD / 2, 0, z)
    return bolt
  })
  const stand = new THREE.Mesh(new RoundedBoxGeometry(18, 48, 60, 3, 2), painted)
  stand.position.set(-HOLD / 2, -38, 0)
  const foot = new THREE.Mesh(new RoundedBoxGeometry(58, 6, 104, 3, 2), painted)
  foot.position.set(-HOLD / 2, FLOOR + 3, 0)
  scene.add(upper, lower, ...bolts, stand, foot)
  const shade = groundShadow(THREE, scene, 14, 0, 170, 140, FLOOR + 0.4)
  const items = []

  const remove = (it) => {
    scene.remove(it.mesh, it.arrow, it.tag)
    it.mesh.geometry.dispose()
    it.tag.material.map.dispose()
    it.tag.material.dispose()
  }

  function build(spec, z) {
    const geo = new THREE.BoxGeometry(L + HOLD - 2, spec.thick, W, 60, 1, 1)
    geo.translate(L / 2 - HOLD / 2 + 1, 0, 0)
    const mesh = new THREE.Mesh(geo, mats[spec.material])
    mesh.position.z = z
    const arrow = makeArrow(THREE, 0xe5484d)
    arrow.position.z = z
    const tag = label(THREE, spec.name)
    // one strip: its name above it. Two strips: the far one's name above and the near one's below, both nearer the clamp, where a strip hardly moves
    tag.position.set(z ? 44 : L * 0.42, z > 0 ? -20 : 20, z)
    scene.add(mesh, arrow, tag)
    return { mesh, arrow, tag, base: geo.attributes.position.array.slice(), key: `${spec.material}|${spec.thick}|${spec.name}` }
  }

  return {
    update(state) {
      const beams = state.beams
      const half = beams[0].thick / 2
      upper.position.set(-HOLD / 2, half + 6.5, 0)
      lower.position.set(-HOLD / 2, -half - 6.5, 0)
      bolts.forEach((b) => { b.position.y = half + 13 })
      while (items.length > beams.length) remove(items.pop())
      beams.forEach((spec, i) => {
        const z = (i - (beams.length - 1) / 2) * 46
        const key = `${spec.material}|${spec.thick}|${spec.name}`
        if (!items[i] || items[i].key !== key) {
          if (items[i]) remove(items[i])
          items[i] = build(spec, z)
        }
        const it = items[i]
        const pos = it.mesh.geometry.attributes.position
        const arr = pos.array
        const broken = spec.broken || 0
        const pivotDrop = drop(0.5, spec.tip)
        const angle = -broken * 1.0
        const cos = Math.cos(angle)
        const sin = Math.sin(angle)
        for (let k = 0; k < pos.count; k += 1) {
          const x0 = it.base[k * 3]
          const y0 = it.base[k * 3 + 1]
          const u = x0 / L
          if (broken > 0 && u > 0.5) {
            const rx = x0 - L / 2
            arr[k * 3] = L / 2 + rx * cos - y0 * sin + broken * 6
            arr[k * 3 + 1] = -pivotDrop + rx * sin + y0 * cos - broken * 28
          } else {
            arr[k * 3] = x0
            arr[k * 3 + 1] = y0 - drop(u, spec.tip)
          }
        }
        pos.needsUpdate = true
        it.mesh.geometry.computeVertexNormals()
        it.arrow.visible = spec.load > 0.02 && broken === 0
        it.arrow.position.set(L - 8, -drop(1, spec.tip) + spec.thick / 2 + 4 + 24 * (1 - Math.min(1, spec.load)), z)
      })
    },
    dispose() {
      items.forEach(remove)
      weave.dispose()
      shade.dispose()
      Object.values(mats).forEach((m) => m.dispose())
    },
  }
}

// ---------------------------------------------------------------------------------------------------------------
// a woven carbon plate pulled at an angle to its fibres. state: { angle (degrees), stretch (how much longer it gets, 0 to 0.6) }
// ---------------------------------------------------------------------------------------------------------------
export function createPlate({ THREE, scene }) {
  const weave = weaveTexture(THREE, [2.5, 2.5])
  weave.center.set(0.5, 0.5)
  const plate = new THREE.Mesh(new THREE.BoxGeometry(80, 3, 80), new THREE.MeshStandardMaterial({ map: weave, roughness: 0.45, metalness: 0.25 }))
  plate.position.y = 12
  scene.add(plate)
  const clampMat = new THREE.MeshStandardMaterial({ color: 0x8a93a0, metalness: 0.9, roughness: 0.35 })
  const left = new THREE.Mesh(new THREE.BoxGeometry(8, 8, 90), clampMat)
  const right = left.clone()
  left.position.y = right.position.y = 12
  scene.add(left, right)
  const arrowL = makeArrow(THREE, 0xe5484d, 30)
  arrowL.rotation.z = -Math.PI / 2 // points to -x
  const arrowR = makeArrow(THREE, 0xe5484d, 30)
  arrowR.rotation.z = Math.PI / 2 // points to +x
  arrowL.position.y = arrowR.position.y = 12
  scene.add(arrowL, arrowR)
  const tags = [-1, 1].map((side) => { const s = label(THREE, 'pull'); s.position.set(side * 62, 28, 0); scene.add(s); return s })

  return {
    update(state, seconds) {
      weave.rotation = (state.angle * Math.PI) / 180
      const pulse = 0.5 - 0.5 * Math.cos(seconds * 2.2)
      const k = 1 + state.stretch * pulse
      plate.scale.x = k
      const half = 40 * k
      left.position.x = -half - 4
      right.position.x = half + 4
      arrowL.position.x = -half - 34 - 8 * pulse // the whole arrow stands clear of the clamp
      arrowR.position.x = half + 34 + 8 * pulse
      tags[0].position.x = -half - 22
      tags[1].position.x = half + 22
    },
    dispose() { weave.dispose(); clampMat.dispose(); tags.forEach((s) => { s.material.map.dispose(); s.material.dispose() }) },
  }
}

// ---------------------------------------------------------------------------------------------------------------
// carbon fibre being made: a plastic thread runs from one reel through a tube furnace and comes out black onto another.
// In front, a hair and one carbon fibre lie side by side at the same scale.
// ---------------------------------------------------------------------------------------------------------------
export function createThread({ THREE, scene }) {
  const steel = new THREE.MeshStandardMaterial({ color: 0x8e98a5, metalness: 0.85, roughness: 0.35, side: THREE.DoubleSide })
  const frame = new THREE.MeshStandardMaterial({ color: 0x4b5665, metalness: 0.35, roughness: 0.55 })
  const hot = new THREE.MeshStandardMaterial({ color: 0xff8a3a, emissive: 0xff5a10, emissiveIntensity: 1.2, roughness: 0.6 })
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); scene.add(m); return m }
  const LINE = 46 // height of the thread
  const REEL = 16
  const FAR = 128

  // the thread: white, then brown in the heat, then black
  const thread = new THREE.CylinderGeometry(1.5, 1.5, FAR * 2, 10, 120, true)
  const white = new THREE.Color(0xf1ede2)
  const brown = new THREE.Color(0x8a5a2c)
  const black = new THREE.Color(0x15171a)
  const colours = []
  const at = thread.attributes.position
  for (let i = 0; i < at.count; i += 1) {
    const x = -at.getY(i) // the cylinder is turned to lie along x
    const k = Math.min(1, Math.max(0, (x + 32) / 64))
    const c = k < 0.5 ? white.clone().lerp(brown, k * 2) : brown.clone().lerp(black, k * 2 - 1)
    colours.push(c.r, c.g, c.b)
  }
  thread.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3))
  add(thread, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }), 0, LINE, 0).rotation.z = Math.PI / 2

  // two reels: full of white thread, and filling with black. The holes in their sides show them turning
  const reels = [[-FAR, 0xf1ede2], [FAR, 0x1b1d21]].map(([x, color]) => {
    const reel = new THREE.Group()
    const wound = new THREE.Mesh(new THREE.CylinderGeometry(REEL, REEL, 26, 48), new THREE.MeshStandardMaterial({ color, roughness: 0.65 }))
    wound.rotation.x = Math.PI / 2
    reel.add(wound)
    const side = new THREE.Shape().absarc(0, 0, REEL + 6, 0, TAU, false)
    for (let i = 0; i < 5; i += 1) side.holes.push(new THREE.Path().absarc(Math.cos((i / 5) * TAU) * 13, Math.sin((i / 5) * TAU) * 13, 3.6, 0, TAU, true))
    const plate = new THREE.ExtrudeGeometry(side, { depth: 2, bevelEnabled: false, curveSegments: 40 })
    for (const z of [-15, 13]) { const p = new THREE.Mesh(plate, steel); p.position.z = z; reel.add(p) }
    reel.position.set(x, LINE - REEL, 0)
    scene.add(reel)
    for (const z of [-20, 20]) add(new RoundedBoxGeometry(6, LINE - REEL + 6, 4, 2, 1), frame, x, (LINE - REEL + 6) / 2, z)
    add(new THREE.CylinderGeometry(2.4, 2.4, 44, 20), steel, x, LINE - REEL, 0).rotation.x = Math.PI / 2
    add(new RoundedBoxGeometry(36, 4, 52, 2, 1.5), frame, x, 2, 0)
    return reel
  })

  // the furnace: a steel tube cut open at the front, so the glowing rings inside can be seen
  const shell = add(new THREE.CylinderGeometry(21, 21, 76, 56, 1, true, Math.PI * 0.72, Math.PI * 1.3), steel, 0, LINE, 0)
  shell.rotation.z = Math.PI / 2
  const ring = new THREE.TorusGeometry(15, 1.5, 12, 48)
  for (let i = -3; i <= 3; i += 1) add(ring, hot, i * 10, LINE, 0).rotation.y = Math.PI / 2
  const rim = new THREE.TorusGeometry(21, 1.8, 14, 56)
  for (const x of [-38, 38]) { add(rim, steel, x, LINE, 0).rotation.y = Math.PI / 2; add(new RoundedBoxGeometry(6, LINE - 20, 30, 2, 1), frame, x * 0.8, (LINE - 20) / 2, 0) }
  const fire = new THREE.PointLight(0xff7a2a, 900, 90)
  fire.position.set(0, LINE, 6)
  scene.add(fire)

  // a hair is about ten times thicker than a carbon fibre
  const FRONT = 84
  add(new THREE.CapsuleGeometry(13, 74, 12, 40), new THREE.MeshStandardMaterial({ color: 0x7a5434, roughness: 0.55 }), -62, 13, FRONT).rotation.z = Math.PI / 2
  add(new THREE.CapsuleGeometry(1.3, 97, 6, 16), new THREE.MeshStandardMaterial({ color: 0x8b95a3, roughness: 0.3, metalness: 0.5 }), 62, 13, FRONT).rotation.z = Math.PI / 2
  const shades = [[-FAR, 0, 56, 70], [FAR, 0, 56, 70], [0, 0, 100, 60], [-62, FRONT, 116, 34], [62, FRONT, 110, 12]].map((s) => groundShadow(THREE, scene, ...s))
  const tags = [
    ['plastic thread', -78, LINE + 14, 0],
    ['carbon thread', 78, LINE + 14, 0],
    ['over 1000 °C, no oxygen', 0, LINE + 36, 0],
    ['human hair, about 70 µm', -62, -6, FRONT + 14],
    ['carbon fibre, about 7 µm', 62, -6, FRONT + 14],
  ].map(([text, x, y, z]) => { const s = label(THREE, text); s.position.set(x, y, z); scene.add(s); return s })

  return {
    update(state, seconds) {
      hot.emissiveIntensity = 1.15 + 0.2 * Math.sin(seconds * 2.2)
      reels.forEach((r) => { r.rotation.z = -seconds * 0.9 })
    },
    dispose() {
      tags.forEach((s) => { s.material.map.dispose(); s.material.dispose() })
      shades.forEach((s) => s.dispose())
    },
  }
}

// ---------------------------------------------------------------------------------------------------------------
// a circuit board with its two layers pulled apart: the signal runs along the trace on top, and the return current flows in the
// copper ground layer beneath. state: { cut, paused }
// ---------------------------------------------------------------------------------------------------------------
export function createBoard({ THREE, scene }) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z)
  const TOP = 40 // height of the top layer
  const LOW = 8 // height of the ground layer
  const END = 58 // where the signal starts and ends
  const resin = new THREE.MeshStandardMaterial({ color: 0x1f8a5c, roughness: 0.5, transparent: true, opacity: 0.34, depthWrite: false })
  const copper = new THREE.MeshStandardMaterial({ color: 0x9a6238, metalness: 0.75, roughness: 0.45 })
  const gold = new THREE.MeshStandardMaterial({ color: 0xd8b45a, metalness: 0.9, roughness: 0.3 })
  const chipMat = new THREE.MeshStandardMaterial({ color: 0x1b1e23, roughness: 0.6 })

  const top = new THREE.Mesh(new THREE.BoxGeometry(160, 2.4, 92), resin)
  top.position.y = TOP
  const rim = new THREE.LineSegments(new THREE.EdgesGeometry(top.geometry), new THREE.LineBasicMaterial({ color: 0x6fd6a6 }))
  rim.position.y = TOP
  scene.add(top, rim)
  // a chip at each end, with its legs
  for (const x of [-END - 8, END + 8]) {
    const chip = new THREE.Mesh(new RoundedBoxGeometry(18, 6, 26, 3, 1), chipMat)
    chip.position.set(x, TOP + 5, 0)
    scene.add(chip)
    for (let i = -3; i <= 3; i += 1) for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(4, 1, 1.6), gold)
      leg.position.set(x + side * 10.5, TOP + 1.8, i * 3.4)
      scene.add(leg)
    }
  }

  // the ground layer, whole or with a slot cut under the trace
  const slot = { x: 13, z0: -26, z1: 24 }
  const sheet = (open) => {
    const s = new THREE.Shape([[-80, -46], [80, -46], [80, 46], [-80, 46]].map(([x, y]) => new THREE.Vector2(x, y)))
    if (open) s.holes.push(new THREE.Path([[-slot.x, -slot.z1], [-slot.x, -slot.z0], [slot.x, -slot.z0], [slot.x, -slot.z1]].map(([x, y]) => new THREE.Vector2(x, y))))
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false }), copper)
    m.rotation.x = -Math.PI / 2
    m.position.y = LOW - 1.6
    scene.add(m)
    return m
  }
  const whole = sheet(false)
  const cutOpen = sheet(true)

  // one loop: out along the trace, down, back through the ground, and up again
  const up = TOP + 2.4
  const low = LOW + 1.4
  const signal = flowWire(THREE, scene, [V(-END, up, 0), V(END, up, 0)], 1.5, 0x2f6fc4, { light: 0x8cc4ff })
  const back = (points) => flowWire(THREE, scene, [V(END, up, 0), V(END, low, 0), ...points, V(-END, low, 0), V(-END, up, 0)], 1.5, 0xb8641a, { light: 0xffc27a, bend: 5 })
  const straight = back([])
  const turn = slot.z1 + 11
  const detour = back([V(slot.x + 12, low, 0), V(slot.x + 12, low, turn), V(-slot.x - 12, low, turn), V(-slot.x - 12, low, 0)])

  const shade = groundShadow(THREE, scene, 0, 0, 190, 120)
  const tags = [
    ['signal, out', 0, TOP + 17, 0],
    ['return current, in the ground layer', 0, -8, 60],
    ['cut in the ground', 0, LOW, -4],
  ].map(([text, x, y, z]) => { const s = label(THREE, text); s.position.set(x, y, z); scene.add(s); return s })

  return {
    update(state, seconds, dt) {
      const step = state.paused ? 0 : dt * 26
      whole.visible = !state.cut
      cutOpen.visible = state.cut
      tags[2].visible = state.cut
      straight.mesh.visible = !state.cut
      detour.mesh.visible = state.cut
      signal.move(step)
      straight.move(step)
      detour.move(step)
    },
    dispose() {
      ;[signal, straight, detour].forEach((w) => w.dispose())
      shade.dispose()
      tags.forEach((s) => { s.material.map.dispose(); s.material.dispose() })
    },
  }
}
