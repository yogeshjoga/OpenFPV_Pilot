// A small drone in Angle mode: the sticks ask for a lean, the drone turns itself to that lean and holds it. Pure maths, no screen.
// x is forward from the start, z is to the right, h is height, all in metres; angles in radians. pitch > 0 is nose down, roll > 0 is
// right side down, and heading > 0 is turned to the right. Motors are front right, front left, rear right, rear left.

const G = 9.81
export const MAX_LEAN = (30 * Math.PI) / 180
export const HOVER = 0.5 // throttle that holds the height, 0 to 1
const YAW_RATE = 2.2 // rad/s at full stick
const STIFF = 90 // how hard the drone turns itself towards the asked lean
const CALM = 17
const ANGULAR_MAX = 45 // rad/s², what the motors can manage
const DRAG = 0.55 // 1/s
export const FIELD = 3.2 // metres from the middle to the edge of the flying field
const TOP = 4

export const START = { h: 0, x: 0, z: 0, vx: 0, vh: 0, vz: 0, pitch: 0, roll: 0, heading: 0, dPitch: 0, dRoll: 0, dHeading: 0, motors: [0, 0, 0, 0] }
export const HOVERING = { ...START, h: 1.5, motors: [HOVER, HOVER, HOVER, HOVER] }

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
// the push of all four motors, in drone weights: it grows with the square of motor speed
export const push = (throttle) => (throttle / HOVER) ** 2

// sticks: throttle 0 to 1; yaw, pitch and roll -1 to 1 (pitch 1 is stick away from you, which is forward)
export function fly(s, sticks, dt) {
  const { throttle, yaw = 0, pitch = 0, roll = 0 } = sticks
  const T = push(throttle)
  const flying = s.h > 0.001 || T > 1
  const turn = (want, now, rate) => clamp(STIFF * (want * MAX_LEAN - now) - CALM * rate, -ANGULAR_MAX, ANGULAR_MAX)
  const aPitch = flying ? turn(pitch, s.pitch, s.dPitch) : 0
  const aRoll = flying ? turn(roll, s.roll, s.dRoll) : 0
  const aYaw = flying ? clamp(9 * (yaw * YAW_RATE - s.dHeading), -14, 14) : 0

  // The motors differ only while the lean or the turn is changing. Rear pair faster: nose down. Left pair faster: leans right.
  // Front right and rear left turn anticlockwise, so when they speed up the body is twisted clockwise: to the right.
  const p = aPitch * 0.011
  const r = aRoll * 0.011
  const y = aYaw * 0.018
  const share = [T - p - r + y, T - p + r - y, T + p - r - y, T + p + r + y]
  const motors = share.map((f) => clamp(HOVER * Math.sqrt(Math.max(0, f)), 0, 1))

  const n = { ...s, motors }
  n.dPitch = s.dPitch + aPitch * dt
  n.dRoll = s.dRoll + aRoll * dt
  n.dHeading = s.dHeading + aYaw * dt
  n.pitch = s.pitch + n.dPitch * dt
  n.roll = s.roll + n.dRoll * dt
  n.heading = s.heading + n.dHeading * dt

  const up = T * Math.cos(n.pitch) * Math.cos(n.roll)
  const ahead = T * Math.sin(n.pitch)
  const right = T * Math.sin(n.roll)
  const c = Math.cos(n.heading)
  const k = Math.sin(n.heading)
  n.vh = s.vh + (G * (up - 1) - 0.9 * s.vh) * dt
  n.vx = s.vx + (G * (ahead * c - right * k) - DRAG * s.vx) * dt
  n.vz = s.vz + (G * (ahead * k + right * c) - DRAG * s.vz) * dt
  n.h = s.h + n.vh * dt
  n.x = s.x + n.vx * dt
  n.z = s.z + n.vz * dt

  if (n.h <= 0) Object.assign(n, { h: 0, vh: 0, vx: 0, vz: 0, pitch: 0, roll: 0, dPitch: 0, dRoll: 0, dHeading: 0 })
  if (n.h > TOP) Object.assign(n, { h: TOP, vh: Math.min(0, n.vh) })
  // a soft net around the field
  if (Math.abs(n.x) > FIELD) { n.x = Math.sign(n.x) * FIELD; n.vx = 0 }
  if (Math.abs(n.z) > FIELD) { n.z = Math.sign(n.z) * FIELD; n.vz = 0 }
  return n
}
