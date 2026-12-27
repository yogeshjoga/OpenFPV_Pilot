// The analog video link: bands, channels, ghosts and settings of a video transmitter (VTX). No drawing in here, so it can be tested.
// Channel table: Betaflight's standard VTX table, the same as the common 5.8 GHz charts.
export const VTX_BANDS = [
  { id: 'A', name: 'Boscam A', mhz: [5865, 5845, 5825, 5805, 5785, 5765, 5745, 5725] },
  { id: 'B', name: 'Boscam B', mhz: [5733, 5752, 5771, 5790, 5809, 5828, 5847, 5866] },
  { id: 'E', name: 'Boscam E', mhz: [5705, 5685, 5665, 5645, 5885, 5905, 5925, 5945] },
  { id: 'F', name: 'Fatshark', mhz: [5740, 5760, 5780, 5800, 5820, 5840, 5860, 5880] },
  { id: 'R', name: 'Raceband', mhz: [5658, 5695, 5732, 5769, 5806, 5843, 5880, 5917] },
]

export const channelMhz = (band, channel) => VTX_BANDS.find((b) => b.id === band).mhz[channel - 1]

// India, rules for low power short range devices, G.S.R. 1047(E) of 18 October 2018: 5725 to 5875 MHz, 25 mW e.i.r.p. (antenna gain included), no licence
export const FREE_INDIA = { from: 5725, to: 5875, mw: 25 }

// An analog picture needs about 30 MHz of room, 15 MHz on each side of its channel
export const PICTURE_WIDTH = 30

// 'inside' the licence-free range, at its 'edge' (part of the picture hangs over), or 'outside'
export function freeZone(mhz, zone = FREE_INDIA) {
  if (mhz < zone.from || mhz > zone.to) return 'outside'
  const room = Math.min(mhz - zone.from, zone.to - mhz)
  return room < PICTURE_WIDTH / 2 ? 'edge' : 'inside'
}

// How much snow the goggles show, from 0 (clean) to 1 (only snow), when they listen a little beside the VTX.
// A teaching model: every pair of goggles is a little different, but the order is right.
export const snowFor = (offMhz) => Math.min(1, Math.max(0, (Math.abs(offMhz) - 1) / 19))

// ---- flying together -------------------------------------------------------------------------------------------

export const closestPair = (mhz) => {
  const sorted = [...mhz].sort((a, b) => a - b)
  return Math.min(...sorted.slice(1).map((v, i) => v - sorted[i]))
}

// Two transmitters near each other also make ghosts: false signals at 2a - b (intermodulation).
// Gives back every ghost with the pilot it comes closest to, the worst first.
export function ghosts(mhz) {
  const list = []
  mhz.forEach((a, i) => mhz.forEach((b, j) => {
    if (i === j) return
    const at = 2 * a - b
    const others = mhz.filter((_, k) => k !== i && k !== j)
    if (!others.length) return
    const hits = others.reduce((best, v) => (Math.abs(v - at) < Math.abs(best - at) ? v : best))
    list.push({ at, from: [a, b], hits, off: Math.abs(hits - at) })
  }))
  return list.sort((p, q) => p.off - q.off)
}

export function groupVerdict(mhz) {
  if (closestPair(mhz) < PICTURE_WIDTH) return 'overlap'
  const worst = ghosts(mhz)[0]
  if (worst && worst.off < 10) return 'ghost'
  return 'good'
}

// ---- power and settings ----------------------------------------------------------------------------------------

export const mwToDbm = (mw) => Math.round(10 * Math.log10(mw))
// In open air the range grows with the square root of the power: four times the power is twice as far
export const reachAgainst = (mw, base = 25) => Math.sqrt(mw / base)

// The same choices as lines for the CLI tab of Betaflight. Band and power are places in the VTX table, counted from 1.
export function cliLines({ band, channel, powerPlace, lowPower, video }) {
  return [
    `set vtx_band = ${VTX_BANDS.findIndex((b) => b.id === band) + 1}`,
    `set vtx_channel = ${channel}`,
    `set vtx_power = ${powerPlace}`,
    `set vtx_low_power_disarm = ${lowPower}`,
    `set vcd_video_system = ${video}`,
    'save',
  ]
}

// ---- one line of an analog picture -----------------------------------------------------------------------------

export const FORMATS = {
  PAL: { lines: 625, frames: 25, lineUs: 64 },
  NTSC: { lines: 525, frames: 30, lineUs: 63.6 },
}

// The voltage of one picture line, with u from 0 to 1 along the line: first the sync dip that says "a new line starts", then the picture.
// `light` gives the brightness (0 to 1) along the line. Sync is -0.3 V, black 0 V and white 0.7 V.
export const PICTURE_FROM = 0.17
export function lineVolts(u, light) {
  if (u < 0.025) return 0
  if (u < 0.098) return -0.3
  if (u < PICTURE_FROM || u > 0.985) return 0
  return 0.7 * light((u - PICTURE_FROM) / (0.985 - PICTURE_FROM))
}

// The radio wave that carries the line: its pitch goes up and down with the voltage. `points` are heights from -1 to 1.
export function carrier(volts, { slow = 26, fast = 62 } = {}) {
  let phase = 0
  return volts.map((v) => {
    phase += (2 * Math.PI * (slow + ((v + 0.3) / 1) * (fast - slow))) / volts.length
    return Math.sin(phase)
  })
}

// The small test picture of the lesson: sky, sun, ground and a race gate. u and v go from 0 to 1, colours from 0 to 255.
export function scenery(u, v) {
  const gx = Math.abs(u - 0.6)
  const gy = Math.abs(v - 0.56)
  if (Math.max(gx * 1.78, gy) < 0.3 && Math.max(gx * 1.78, gy) > 0.23) return [242, 110, 34]
  if ((u - 0.2) ** 2 * 3.16 + (v - 0.22) ** 2 < 0.0085) return [255, 246, 205]
  const hill = 0.6 + 0.05 * Math.sin(u * 7 + 1) + 0.025 * Math.sin(u * 17)
  if (v < hill) { const k = v / hill; return [92 + 96 * k, 150 + 62 * k, 214 + 26 * k] }
  const near = (v - hill) / (1 - hill)
  const path = Math.abs(u - 0.6) < 0.05 + 0.2 * near
  return path ? [176 - 20 * near, 160 - 20 * near, 128 - 18 * near] : [70 + 26 * near, 124 - 22 * near, 62 - 10 * near]
}
export const brightness = ([r, g, b]) => (0.299 * r + 0.587 * g + 0.114 * b) / 255
