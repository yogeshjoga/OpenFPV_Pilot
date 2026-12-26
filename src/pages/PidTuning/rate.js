// The turning-speed loop, the one Betaflight's P, I, D and feedforward numbers really work on, with a vibrating gyro and filters.
// One axis of a typical 5-inch quad. The gains use the scales of the Betaflight code, so the numbers feel like the real ones.
// Used by the deeper chapters of the PID page; the claims those chapters make are tested in rate.test.mjs.

const TAU = Math.PI * 2
const DT = 1 / 4000
const FULL = 19500 // degrees per second squared from a full motor command
const LAG = 0.022 // seconds: how long a motor needs to follow
const AIR = 2.2 // the air slows the turning, per second
const EVERY = 8 // one recorded point every 2 ms
// what one unit of each gain is worth, as a part of the full motor command
const SCALE = { p: 0.032029e-3, i: 0.244381e-3, d: 0.000529e-3, f: 0.013754e-3 * 0.01 }

export const RATE_GAINS = { p: 45, i: 80, d: 34, f: 0 }
export const MOTOR_HZ = 210 // how often a propeller goes round each second in this flight
const START = 0.1

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const pt1 = (hz) => { // a first-order low-pass filter
  if (!hz) return (x) => x
  const k = 1 - Math.exp(-TAU * hz * DT)
  let y = 0
  return (x) => { y += k * (x - y); return y }
}
// how late a first-order filter makes a signal, in milliseconds
export const delayMs = (hz) => 1000 / (TAU * hz)

// a narrow cut at one frequency (what the RPM filter does at the motor speed and its multiples)
const notch = (hz, q = 5) => {
  const w = TAU * hz * DT
  const a = Math.sin(w) / (2 * q)
  const b1 = -2 * Math.cos(w)
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  return (x) => {
    const y = (x + b1 * x1 + x2 - b1 * y1 - (1 - a) * y2) / (1 + a)
    x2 = x1; x1 = x; y2 = y1; y1 = y
    return y
  }
}

// the same "random" noise every time, so two runs differ only in what was changed
const dice = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 31 - 1 }

// the stick: how fast the drone is asked to turn, in degrees per second
const STICK = {
  // a quick stick move of 300 degrees per second, held
  snap: (t) => 300 * ramp(t - START, 0.05),
  // a flip: full stick, held for most of a turn, and let go
  flip: (t) => 700 * (ramp(t - START, 0.05) - ramp(t - START - 0.5, 0.05)),
  still: () => 0,
}
const ramp = (x, over) => { const s = clamp(x / over, 0, 1); return s * s * (3 - 2 * s) }

export function simulateRate({ gains, move = 'snap', relax = true, gyroHz = 250, dHz = 100, rpmFilter = true, vibration = 0, lagS = LAG, windTorque = 0, seconds = 0.9 } = {}) {
  const g = { ...RATE_GAINS, ...gains }
  const stick = STICK[move]
  const rand = dice(7)
  const smooth = pt1(gyroHz)
  const smoothD = pt1(dHz)
  const cuts = rpmFilter ? [notch(MOTOR_HZ), notch(MOTOR_HZ * 2)] : []
  const slowStick = pt1(15) // I-term relax looks at how quickly the stick changes, above 15 Hz
  const out = { t: [], setpoint: [], rate: [], p: [], i: [], d: [], f: [], u: [], raw: [], clean: [] }
  let rate = 0, motor = 0, integral = 0, last = 0, lastStick = 0, shake = 0
  const steps = Math.round(seconds / DT)
  for (let k = 0; k <= steps; k++) {
    const t = k * DT
    const want = stick(t)
    const noise = vibration * (Math.sin(TAU * MOTOR_HZ * t) + 0.45 * Math.sin(TAU * MOTOR_HZ * 2 * t + 1) + 0.35 * rand())
    const raw = rate + noise
    let clean = smooth(raw)
    for (const cut of cuts) clean = cut(clean)
    const err = want - clean
    const turn = smoothD((clean - last) / DT)
    last = clean
    const quick = Math.abs(want - slowStick(want))
    const p = g.p * SCALE.p * err
    const d = -g.d * SCALE.d * turn
    const f = g.f * SCALE.f * ((want - lastStick) / DT)
    lastStick = want
    const wantU = p + integral + d + f
    const u = clamp(wantU, -1, 1)
    integral = clamp(integral + g.i * SCALE.i * err * DT * (relax ? Math.max(0, 1 - quick / 40) : 1), -0.4, 0.4)
    const before = motor
    motor += (u - motor) * (1 - Math.exp(-DT / lagS))
    shake += Math.abs(motor - before)
    rate += (FULL * (motor + windTorque * (t > START ? 1 : 0)) - AIR * rate) * DT
    if (k % EVERY === 0) {
      out.t.push(t); out.setpoint.push(want); out.rate.push(rate); out.p.push(p); out.i.push(integral); out.d.push(d); out.f.push(f); out.u.push(u); out.raw.push(raw); out.clean.push(clean)
    }
  }
  return { ...out, move, metrics: measure(move, out), shake: shake / seconds }
}

function measure(move, r) {
  if (move === 'still') return { kind: 'still' }
  const goal = Math.max(...r.setpoint)
  const cross = (list, part) => r.t[list.findIndex((v) => v >= goal * part)]
  const lateMs = (cross(r.rate, 0.5) - cross(r.setpoint, 0.5)) * 1000
  const past = Math.max(0, (Math.max(...r.rate) / goal - 1) * 100)
  if (move === 'snap') return { kind: 'snap', lateMs, overshootPct: past }
  // after the flip: how far it swings back the other way, and when it is quiet again
  const end = r.t.findIndex((t) => t > START + 0.55)
  const after = r.rate.slice(end)
  let quiet = 0
  for (let k = after.length - 1; k >= 0; k--) if (Math.abs(after[k]) > goal * 0.03) { quiet = (k + 1) * DT * EVERY * 1000; break }
  return { kind: 'flip', lateMs, overshootPct: past, bounce: Math.max(0, -Math.min(...after)), quietMs: quiet }
}

// how strong each frequency is in a signal: { hz, size }, up to `top` hertz (the signal is sampled every DT * EVERY seconds)
export function spectrum({ vibration = 12, throttle = 0.5, gyroHz = 250, rpmFilter = true, top = 600, bins = 121 } = {}) {
  const motor = 90 + 240 * throttle // the motors turn faster with more throttle, and the vibration moves up with them
  const hzs = Array.from({ length: bins }, (_, k) => (k / (bins - 1)) * top)
  const peak = (hz, at, width) => 1 / (1 + ((hz - at) / width) ** 2)
  const low = (hz) => (gyroHz ? 1 / Math.hypot(1, hz / gyroHz) : 1)
  const cut = (hz) => (rpmFilter ? [1, 2, 3].reduce((a, n) => a * (1 - 0.97 * peak(hz, motor * n, 16)), 1) : 1)
  const raw = hzs.map((hz) => vibration * (peak(hz, motor, 9) + 0.5 * peak(hz, motor * 2, 11) + 0.28 * peak(hz, motor * 3, 13) + 0.05) + 9 * Math.exp(-hz / 16))
  return { hzs, raw, clean: hzs.map((hz, k) => raw[k] * low(hz) * cut(hz)), motor }
}
