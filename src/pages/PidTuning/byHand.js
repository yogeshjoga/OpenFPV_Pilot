// PID done by hand: a slow drone and round numbers, so every sum can be followed. Also the listing on the page, as working code.

export const HAND = { target: 10, kp: 2, ki: 0.5, kd: 0.8, dt: 0.1 }
const EASE = 5 // how quickly this drone answers a push

// the first `n` turns of the loop: what was read, each sum, and the push that came out
export function handLoops(n, { target, kp, ki, kd, dt } = HAND) {
  const rows = []
  let angle = 0, speed = 0, sum = 0, last = 0
  for (let k = 0; k < n; k++) {
    const error = target - angle
    const before = sum
    sum += error * dt
    const change = (angle - last) / dt
    const p = kp * error, i = ki * sum, d = 0 - kd * change
    const push = p + i + d
    rows.push({ n: k + 1, t: k * dt, angle, last, error, before, sum, change, p, i, d, push })
    last = angle
    speed += EASE * push * dt
    angle += speed * dt
  }
  return rows
}

// the same steps as the program on the page, so that the listing is tested
export function makePid({ kp, ki, kd, limit, start = 0 }) {
  let sum = 0
  let last = start
  return (target, measured, dt) => {
    const error = target - measured
    const p = kp * error
    const d = (-kd * (measured - last)) / dt
    last = measured
    const next = sum + error * dt
    const out = p + ki * next + d
    if (out > limit) return limit
    if (out < -limit) return -limit
    sum = next
    return out
  }
}

// Ziegler and Nichols, 1942: from the gain at which it swings steadily (ku) and the time of one swing (tu, seconds)
export function zieglerNichols(ku, tu) {
  const kp = 0.6 * ku
  return { kp, ki: kp / (0.5 * tu), kd: kp * 0.125 * tu }
}
