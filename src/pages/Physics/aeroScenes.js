// Two more 3D scenes for the Physics page, in the same form as scenes.js: a banked turn, and a drone sinking into its own prop wash.
import { COLORS, FULL_ARM, aim, arrow, label, makeQuad } from './scenes.js'
import { makeCloud, makeStreamlines, speedSample } from './cfd.js'
import { flowVelocity } from './flow.js'

const RAD = Math.PI / 180
const TAU = Math.PI * 2
const forget = (tags) => tags.forEach((t) => { t.material.map.dispose(); t.material.dispose() })

// ---------------------------------------------------------------------------------------------------------------
// A level turn. The drone goes round a circle at its real turn rate, leaning by the bank angle, and its thrust is split into the part that
// holds it up and the part that pulls it round. The circle is drawn smaller than life: four times the radius is drawn twice as wide.
// state: { bankDeg, radiusM, loadFactor, rateDegPerS, paused }
// ---------------------------------------------------------------------------------------------------------------
export function createTurn({ THREE, scene }) {
  const quad = makeQuad(THREE, { arm: 88 })
  scene.add(quad.group)
  const HEIGHT = 40
  const FLOOR = -110
  const up = arrow(THREE, scene, COLORS.lift)
  const inward = arrow(THREE, scene, COLORS.drag)
  const weight = arrow(THREE, scene, COLORS.weight)
  const thrust = arrow(THREE, scene, COLORS.thrust)
  const tags = { thrust: label(THREE, 'Thrust'), up: label(THREE, 'holds it up'), inward: label(THREE, 'pulls it round'), weight: label(THREE, 'Weight'), centre: label(THREE, 'radius') }
  Object.values(tags).forEach((t) => scene.add(t))
  // the path, the middle of the circle, the line between them, and the drone's shadow on the floor
  const paint = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, toneMapped: false, depthWrite: false })
  const path = new THREE.Mesh(new THREE.BufferGeometry(), paint(COLORS.track, 0.75))
  const middle = new THREE.Mesh(new THREE.SphereGeometry(5, 20, 14), paint(COLORS.track, 1))
  middle.position.y = HEIGHT
  const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1, 8).rotateX(Math.PI / 2).translate(0, 0, 0.5), paint(COLORS.track, 0.55))
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(96, 40).rotateX(-Math.PI / 2), paint(0x000000, 0.35))
  scene.add(path, middle, spoke, shadow)
  let R = 120
  let built = 0
  let angle = 0.9

  return {
    update(state, seconds, dt) {
      const step = state.paused ? 0 : dt
      const wanted = Math.min(200, Math.max(60, 21 * Math.sqrt(state.radiusM)))
      R += (wanted - R) * Math.min(1, dt * 4)
      if (Math.abs(R - built) > 0.4) {
        built = R
        path.geometry.dispose()
        path.geometry = new THREE.TorusGeometry(R, 1.3, 8, 128).rotateX(Math.PI / 2)
        path.position.y = HEIGHT
      }
      angle = (angle + Math.min(150, state.rateDegPerS) * RAD * step) % TAU
      const c = Math.cos(angle)
      const s = Math.sin(angle)
      const at = new THREE.Vector3(R * c, HEIGHT, R * s)
      const toCentre = new THREE.Vector3(-c, 0, -s)
      const bank = state.bankDeg * RAD
      quad.group.position.copy(at)
      quad.group.rotation.set(bank, Math.atan2(-c, -s), 0, 'YXZ') // the nose along the path, the inner side down
      quad.spin(step, 46 * Math.sqrt(state.loadFactor))
      shadow.position.set(at.x, FLOOR + 1, at.z)
      spoke.position.set(0, HEIGHT, 0)
      spoke.rotation.y = Math.PI / 2 - angle
      spoke.scale.set(1, 1, R)
      const k = Math.min(112, 250 / state.loadFactor) // the length of an arrow for 1 g
      const lean = new THREE.Vector3(0, Math.cos(bank), 0).addScaledVector(toCentre, Math.sin(bank))
      aim(thrust, at, lean, k * state.loadFactor)
      aim(up, at, new THREE.Vector3(0, 1, 0), k)
      aim(inward, at, toCentre, k * Math.tan(bank))
      aim(weight, at, new THREE.Vector3(0, -1, 0), k)
      tags.thrust.write(`Thrust ${state.loadFactor.toFixed(2)} × weight`)
      tags.thrust.position.copy(at).addScaledVector(lean, k * state.loadFactor + 14)
      tags.up.position.copy(at).add(new THREE.Vector3(0, k + 14, 0)).addScaledVector(toCentre, -34)
      tags.inward.position.copy(at).addScaledVector(toCentre, k * Math.tan(bank) + 30)
      tags.weight.position.copy(at).add(new THREE.Vector3(0, -k - 12, 0))
      tags.centre.write(`radius ${state.radiusM < 10 ? state.radiusM.toFixed(1) : Math.round(state.radiusM)} m`)
      tags.centre.position.set(0, HEIGHT - 34, 0)
    },
    dispose() { path.geometry.dispose(); forget(Object.values(tags)) },
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Coming down into your own air, seen by someone who sinks with the drone, so the still air rushes up past it. The faster the drone sinks,
// the sooner that rising air stops the stream from the propellers and turns it round, until it goes back in at the top: a vortex ring.
// It is a teaching picture built from the same rotor flow as the other labs, not a measurement.
// state: { descent (m/s), forward (m/s), vi (m/s), ratio, shake, kind, spin, paused }
// ---------------------------------------------------------------------------------------------------------------
const SAYS = { clean: 'clean air', wash: 'rough air: it shakes', ring: 'vortex ring: it sinks', fast: 'falling through its own air' }

export function createPropWash({ THREE, scene }) {
  const quad = makeQuad(THREE, { arm: FULL_ARM })
  scene.add(quad.group)
  const Y = 60
  const rotors = quad.motorPositions.map((m) => ({ x: m.x, y: 0, z: m.z, R: quad.rotorR, vi: 7, floor: true }))
  const thrown = [0, 0, 0]
  let turnAt = -9999 // how high the place is where the stream is turned back
  let live = { descent: 0, forward: 0 }
  const field = (out, x, y, z) => {
    const height = y - turnAt
    if (height > 0) flowVelocity(thrown, x, height, z, rotors)
    else thrown[0] = thrown[1] = thrown[2] = 0
    out[0] = thrown[0] - live.forward
    out[1] = thrown[1] + live.descent
    out[2] = thrown[2]
    return Math.hypot(out[0], out[1], out[2])
  }
  const lines = makeStreamlines(THREE, {
    count: 820,
    length: 26,
    mmPerSecond: 20,
    life: 3,
    floorY: -Infinity,
    field,
    spawn: (i, p) => {
      if (i % 5 < 3) { // close round the propellers
        const r0 = rotors[i % 4]
        const a = Math.random() * TAU
        const r = r0.R * (0.1 + 1.3 * Math.sqrt(Math.random()))
        p[0] = r0.x + Math.cos(a) * r
        p[1] = Y + 12 + (Math.random() * 2 - 1) * 90
        p[2] = r0.z + Math.sin(a) * r
      } else { // and in the still air all round
        p[0] = (Math.random() * 2 - 1) * 300 + live.forward * 12
        p[1] = (Math.random() * 2 - 1.1) * 260
        p[2] = (Math.random() * 2 - 1) * 260
      }
    },
    keep: (x, y, z) => Math.abs(y) < 330 && Math.abs(x) < 420 && Math.abs(z) < 320,
  })
  scene.add(lines.object)
  const cloud = makeCloud(THREE, { count: 11000, size: 9 })
  scene.add(cloud.object)
  const rising = arrow(THREE, scene, COLORS.wind)
  const tags = { drone: label(THREE, SAYS.clean), rising: label(THREE, 'air rushing up past it'), down: label(THREE, 'air thrown down') }
  Object.values(tags).forEach((t) => scene.add(t))
  let painted = ''

  return {
    update(state, seconds, dt) {
      const step = state.paused ? 0 : dt
      live = state
      // the stream from the propellers is stopped nearer to them the faster the drone sinks
      const gap = quad.rotorR * Math.min(9, 1.35 / Math.max(0.05, state.ratio * Math.max(0.12, state.inside)) ** 1.25)
      turnAt = Y + quad.rotorY - gap
      const grip = Math.max(0.35, 1 - Math.max(0, state.ratio - 1.5) * 0.8)
      for (const r of rotors) { r.y = gap; r.vi = state.vi * grip }
      const s = state.shake
      const wave = (a, b) => Math.sin(seconds * a) * 0.6 + Math.sin(seconds * b + 1.3) * 0.4
      quad.group.position.set(0, Y + s * 5 * wave(19, 31), 0)
      quad.group.rotation.set(s * 7 * RAD * wave(17, 41), s * 4 * RAD * wave(7, 13), s * 7 * RAD * wave(23, 37) - Math.min(24, state.forward * 2) * RAD)
      quad.spinEach(step, [0, 1, 2, 3].map((i) => state.spin * (1 + s * 0.35 * Math.sin(seconds * (13 + i * 5) + i))))
      const speedMax = 2.1 * state.vi
      const key = `${state.descent}|${state.forward}|${state.vi.toFixed(2)}`
      if (key !== painted) {
        painted = key
        const out = [0, 0, 0]
        cloud.fill([-300, -300, -250], [300, 190, 250], (x, y, z, c) => {
          field(out, x, y, z)
          return speedSample(Math.hypot(thrown[0], thrown[1], thrown[2]), speedMax, c)
        })
      }
      cloud.tick()
      lines.update(step, speedMax)
      aim(rising, new THREE.Vector3(-235, -190, 60), new THREE.Vector3(0, 1, 0), state.descent * 13)
      tags.rising.visible = state.descent > 0.4
      tags.rising.position.set(-235, -205, 60)
      tags.drone.write(SAYS[state.kind])
      tags.drone.position.set(0, Y + 105, 0)
      tags.down.visible = gap > 110
      tags.down.position.set(110, Y - 120, 90)
    },
    dispose() { lines.dispose(); cloud.dispose(); forget(Object.values(tags)) },
  }
}
