// What the numbers of a test flight mean, and what to change next. Used by the tuning bench.

// "6% short" or "6% past": which side of the target it ended on
export const offTarget = (pct) => (Math.abs(pct) < 0.5 ? 'on target' : `${Math.abs(pct).toFixed(0)}% ${pct > 0 ? 'short' : 'past'}`)

export function diagnose(test, m) {
  if (!m) return null
  if (m.kind === 'step') {
    if (!m.settled && m.overshootPct > 40) return { tone: 'bad', title: 'It rings', text: 'It swings well past the target and keeps going. P is too high or D is too low. Lower P or raise D.' }
    if (m.overshootPct > 25) return { tone: 'warn', title: 'Too much overshoot', text: 'It goes noticeably past the target. A little more D, or a little less P, will calm it.' }
    if (!m.settled && m.steadyErrorPct < -5) return { tone: 'warn', title: 'It went past, and comes back slowly', text: 'It is still past the target when the test ends. While P was slowly pulling it over, the I term kept adding up, and now it needs time to let go. Raise P, or lower I.' }
    if (!m.settled && m.steadyErrorPct > 5) return { tone: 'warn', title: 'It stops short', text: 'It has not reached the target yet. P is too low for this much D, so it only creeps there. Raise P, or lower D.' }
    if (m.riseMs != null && m.riseMs > 220) return { tone: 'warn', title: 'Smooth but slow', text: 'The response is gentle and takes a while to arrive. Raise P to make it follow the stick faster.' }
    return { tone: 'good', title: 'A good response', text: 'Quick, with little overshoot, and it settles on the target. This is what a locked-in tune looks like.' }
  }
  if (m.kind === 'gust') {
    if (!m.recovered) return { tone: 'bad', title: 'It will not settle after the gust', text: 'It is still wobbling when the test ends. Raise D, or lower P.' }
    if (m.peakDeg > 12) return { tone: 'warn', title: 'A big knock', text: 'The gust throws it a long way. More P and D resist it better.' }
    if (m.recoverMs > 500) return { tone: 'warn', title: 'Slow to recover', text: 'It takes a while to get back. Check P is not too high (ringing) or too low (soft).' }
    return { tone: 'good', title: 'Recovers well', text: 'A small knock, and it comes straight back on target.' }
  }
  if (m.kind === 'push') {
    if (!m.recovered && Math.abs(m.offsetDeg) > 1) return { tone: 'bad', title: 'It stays tilted', text: 'The steady push leaves it off target. That offset is what the I term removes. Raise I.' }
    if (m.recoverMs > 1500) return { tone: 'warn', title: 'It creeps back slowly', text: 'I is doing its job, slowly. A higher I gets there sooner.' }
    return { tone: 'good', title: 'Holds against the wind', text: 'The I term has pushed the error away, so the drone holds its angle.' }
  }
  if (!m.recovered || m.peakDeg > 8) return { tone: 'bad', title: 'Prop wash shakes it', text: 'The turbulence gets a grip and the shaking grows. Raise D to damp it.' }
  if (m.peakDeg > 5) return { tone: 'warn', title: 'Some shaking', text: 'It copes but is not quiet. A little more D will calm it.' }
  return { tone: 'good', title: 'Calm through the turbulence', text: 'D is damping the shaking well.' }
}
