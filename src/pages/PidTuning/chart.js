// colours for the chart lines
export const LINE = { setpoint: '#7a8494', good: '#30a46c', warn: '#f5a524', bad: '#e5484d', blue: '#3e8ef7', violet: '#a371f7', ink: '#1b2430', P: '#3e8ef7', I: '#30a46c', D: '#e5484d' }

const niceUp = (v) => {
  if (v <= 0) return 1
  const mag = 10 ** Math.floor(Math.log10(v))
  const n = v / mag
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag
}

// turns recorded runs into the props the chart needs
// runs: [{ label, color, result, dash?, width? }]; channel: 'angle' | 'rate' | 'terms' | 'torque'
export function responseChart(runs, channel = 'angle', { showTarget = true } = {}) {
  const first = runs[0].result
  const curves = []
  if (channel === 'angle' && showTarget && first.setpoint.some((v) => v !== 0)) {
    curves.push({ xs: first.t, ys: first.setpoint, color: LINE.setpoint, dash: [5, 3], width: 1.6, label: 'stick asks' })
  }
  for (const r of runs) {
    if (channel === 'terms') {
      curves.push({ xs: r.result.t, ys: r.result.p, color: LINE.P, label: 'P' }, { xs: r.result.t, ys: r.result.i, color: LINE.I, label: 'I' }, { xs: r.result.t, ys: r.result.d, color: LINE.D, label: 'D' })
    } else {
      curves.push({ xs: r.result.t, ys: r.result[channel], color: r.color, dash: r.dash, width: r.width || 2.4, label: r.label })
    }
  }
  const all = curves.flatMap((c) => c.ys)
  const lo = Math.min(0, ...all)
  const hi = Math.max(0.0001, ...all)
  const span = niceUp(Math.max(hi, -lo) * 1.1)
  const yMax = hi > 0 ? (lo < 0 ? span : niceUp(hi * 1.1)) : span
  const yMin = lo < 0 ? -(lo < -hi * 0.05 ? niceUp(-lo * 1.1) : span * 0.05) : 0
  return { curves, xMax: first.t[first.t.length - 1], yMax, yMin }
}

const ROUND = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]
const up = (v) => { const mag = 10 ** Math.floor(Math.log10(v)); return ROUND.find((r) => r * mag >= v * 0.999) * mag }

// the same for the turning-speed runs of rate.js. channel: 'rate' | 'raw' | 'u' | 'i' ...
export function speedChart(runs, channel = 'rate', { target = channel === 'rate' || channel === 'raw' } = {}) {
  const first = runs[0].result
  const curves = target ? [{ xs: first.t, ys: first.setpoint, color: LINE.setpoint, dash: [5, 3], width: 1.6, label: 'stick asks' }] : []
  for (const r of runs) curves.push({ xs: r.result.t, ys: r.result[channel], color: r.color, width: 2.2, label: r.label })
  const all = curves.flatMap((c) => c.ys)
  const hi = Math.max(1e-3, ...all), lo = Math.min(0, ...all)
  return { curves, xMax: first.t[first.t.length - 1], yMax: up(hi * 1.05), yMin: lo < -0.02 * hi ? -up(-lo * 1.05) : 0 }
}
