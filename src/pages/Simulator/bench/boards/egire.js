// EGIRE Robotics' own boards: the ER-H7 flight controller and the ER60 4-in-1 ESC, a 30.5 mm stack.
// Every pad and plug sits where it is in the board's design files (KiCad, Rev A), in millimetres from the top left corner of
// the board seen from the front, and the pictures are renders of those files.
import { joinByLabel, part } from './build.js'
import { semantics } from './semantics.js'

/** Pixels to the millimetre. A little more than the other stack boards, so the smallest pads can be pointed at. */
const S = 10
const BRAND = { brand: 'EGIRE', source: { label: 'EGIRE Robotics design files, Rev A' } }

const PLUG_H = 58 // a plug drawn beside the board (see Breakout in parts/BoardArt.jsx)
const PIN = 21 // between its pins

/** Puts millimetres on the board into the part's own pixels, leaving the margins free for the plugs and the names. */
const placer = (mx, my) => (x, y) => ({ x: Math.round(mx + x * S), y: Math.round(my + y * S) })

/** The pins of a plug. `first` is where pin 1 is on the board, `step` is +1 or -1: which way the pins count along the edge. */
function plug(id, labels, { edge, at, first, step, y, kind, shift = 0 }) {
  const names = labels.split(' ')
  const middle = at(first[0] + (step * (names.length - 1)) / 2, first[1]).x + shift // moved along a little where two plugs sit side by side
  const seen = {}
  return names.map((label, i) => {
    seen[label] = (seen[label] ?? 0) + 1
    return {
      id: `${id}.${label}${seen[label] > 1 ? `-${seen[label]}` : ''}`,
      label,
      x: Math.round(middle + step * (i - (names.length - 1) / 2) * PIN),
      y: edge === 'top' ? y + 12 : y - 12,
      to: at(first[0] + step * i, first[1]),
      plug: id,
      face: 'front',
      shape: 'pin',
      hit: 18,
      group: id,
      side: edge === 'top' ? 'down' : 'up',
      ...semantics(label, { kind, group: id }),
    }
  })
}

// ---------------------------------------------------------------------------------------------------------------
// ER-H7 flight controller, 36 x 36 mm
// ---------------------------------------------------------------------------------------------------------------

function erH7() {
  const M = { x: 58, y: 84 }
  const w = 360 + 2 * M.x
  const h = 360 + 2 * M.y
  const at = placer(M.x, M.y)
  const box = (cx, cy, bw, bh) => ({ x: at(cx - bw / 2, 0).x, y: at(0, cy - bh / 2).y, w: bw * S, h: bh * S })

  const pins = [
    ...plug('ESC', 'GND VBAT M1 M2 M3 M4 CURR RX4', { edge: 'top', at, first: [21.74, 1.6], step: -1, y: 4, kind: 'fc' }),
    ...plug('HD', '10V GND TX1 RX1 GND RX5', { edge: 'bottom', at, first: [9.4, 34.6], step: 1, y: h - 4, kind: 'fc', shift: -14 }),
    ...plug('GPS', '5V GND TX3 RX3 SDA SCL', { edge: 'bottom', at, first: [21.3, 34.6], step: 1, y: h - 4, kind: 'fc', shift: 14 }),
  ]

  // solder pads on the back: name, where it is, its size, and where its name goes (beside the board, or next to the pad)
  const pad = (label, x, y, mmSize, tag) => {
    const p = at(x, y)
    return { label, ...p, size: [mmSize * S, mmSize * S], tag: tag === 'right' ? { x: w - 26, y: p.y } : tag === 'left' ? { x: 28, y: p.y } : tag === 'top' ? { x: p.x, y: M.y - 28, up: true } : tag === 'bottom' ? { x: p.x, y: h - M.y + 28, up: true } : { x: p.x + tag[0], y: p.y + tag[1] } }
  }
  const column = ['RX6', 'TX6', '5V', 'GND', 'CAM', 'VTX', 'CAMPWR', 'CAMCTL', 'GND', 'TX7']
  const raw = [
    ...column.map((label, i) => pad(label, 34.55, 7.05 + i * 2.2, 1.5, 'right')),
    pad('TX2', 34.55, 29.05, 1, 'right'),
    pad('TX5', 6.84, 1.87, 1, 'top'),
    pad('BZ-', 8.73, 1.43, 1, 'top'),
    pad('PINIO2', 10.73, 1.43, 1, 'top'),
    pad('10V', 25.73, 1.43, 1, 'top'),
    pad('GND', 27.73, 1.43, 1, 'top'),
    pad('RX2', 6.8, 8.54, 1, [-26, 0]),
    pad('TX4', 8.5, 9.05, 1, [24, 8]),
    pad('RX7', 1.5, 25.05, 1, 'left'),
    pad('TX8', 1.5, 27.05, 1, 'left'),
    pad('RX8', 1.5, 29.05, 1, 'left'),
    pad('M5', 6.62, 31.55, 1, [-20, 0]),
    pad('M6', 15.18, 32.71, 1, [-20, 0]),
    pad('M7', 16.94, 32.96, 1, [20, -2]),
    pad('M8', 16.62, 34.67, 1, 'bottom'),
    pad('LED', 19.12, 34.67, 1, 'bottom'),
    pad('5V', 21.62, 34.67, 1, 'bottom'),
    pad('GND', 24.12, 34.67, 1, 'bottom'),
    pad('BZ+', 26.62, 34.67, 1, 'bottom'),
  ]
  const count = {}
  const back = raw.map((p) => {
    count[p.label] = (count[p.label] ?? 0) + 1
    return { id: `B.${p.label}${count[p.label] > 1 ? `-${count[p.label]}` : ''}`, face: 'back', shape: 'pad', hit: p.size[0] > 10 ? 18 : 15, group: 'BACK', ...p, ...semantics(p.label, { kind: 'fc', group: 'BACK' }) }
  })
  const pads = [...pins, ...back]

  return part({
    id: 'egire-er-h7',
    kind: 'fc',
    ...BRAND,
    model: 'ER-H7',
    name: 'EGIRE ER-H7',
    category: 'Flight controllers',
    blurb: 'Our own H7 flight controller, designed to stack with the ER60 ESC. Rev A prototype.',
    specs: ['STM32H743, ICM-42688-P gyro, barometer, OSD', '36 x 36 mm, 30.5 mm mounting', '5 V 2.5 A and switched 10 V 2 A regulators', '8 UARTs, 16 MB blackbox, USB-C'],
    w,
    h,
    pads,
    internal: joinByLabel(pads),
    art: {
      kind: 'fc',
      title: 'ER-H7',
      photo: { front: '/images/boards/er-h7-fc-front.webp', back: '/images/boards/er-h7-fc-back.webp' },
      box: { ...at(0, 0), w: 360, h: 360 },
      holes: [],
      plugs: [{ id: 'ESC', edge: 'top', y: 4, h: PLUG_H }, { id: 'HD', edge: 'bottom', y: h - 4, h: PLUG_H }, { id: 'GPS', edge: 'bottom', y: h - 4, h: PLUG_H }],
      // the design files have no 3D model of these parts, so the picture shows only their copper: their bodies are drawn on, to size
      features: [
        { t: 'shell', ...box(4.2, 18.05, 7.4, 8.94) },
        { t: 'chip', ...box(18.24, 12.48, 4.4, 9.7), label: ['OSD'], tip: 'OSD', flat: true },
        { t: 'chip', ...box(27.2, 6.45, 4.9, 3.9), label: ['10 V'], tip: 'REG', flat: true },
        { t: 'chip', ...box(31.39, 26.05, 4.9, 3.9), label: ['5 V'], tip: 'REG', flat: true },
        { t: 'chip', ...box(18.55, 19.33, 3, 2.5), label: ['GYRO'], tip: 'IMU', flat: true },
        { t: 'chip', ...box(10.64, 27.21, 2.4, 2.6), label: ['BARO'], tip: 'BARO', flat: true },
        { t: 'tag', ...at(6.62, 23.4), text: 'BOOT' },
      ],
      backFeatures: [
        { t: 'chip', ...box(19.3, 18.05, 14, 14), label: ['STM32', 'H743'], flat: true },
        { t: 'chip', ...box(10.89, 31.26, 6, 5), label: ['FLASH'], tip: 'FLASH', flat: true },
      ],
    },
  })
}

// ---------------------------------------------------------------------------------------------------------------
// ER60 4-in-1 ESC, 47 x 44.8 mm
// ---------------------------------------------------------------------------------------------------------------

function er60() {
  const TOP = 84
  const w = 471
  const h = 449 + TOP + 6
  const at = placer(0, TOP)
  const box = (cx, cy, bw, bh) => ({ x: at(cx - bw / 2, 0).x, y: at(0, cy - bh / 2).y, w: bw * S, h: bh * S })
  const link = plug('ESC', 'GND VBAT M1 M2 M3 M4 CURR TLM', { edge: 'top', at, first: [27.05, 1], step: -1, y: 4, kind: 'esc' })

  // the motor and battery pads go right through the board, so they are on both sides. Pads A, B and C of each motor:
  const MOTORS = { M1: [45.2, [32.6, 28.5, 24.4]], M2: [45.2, [20.3, 16.2, 12.1]], M3: [1.9, [23.4, 27.5, 31.6]], M4: [1.9, [11.1, 15.2, 19.3]] }
  const motors = Object.entries(MOTORS).flatMap(([name, [x, ys]]) =>
    ys.map((y, index) => ({ id: `${name.toLowerCase()}${'abc'[index]}`, label: name, ...at(x, y), shape: 'pad', size: [29, 33], hit: 26, motor: { group: name, index } })),
  )
  const power = [
    { id: 'batn', label: 'BAT-', ...at(17.65, 42.45), shape: 'pad', size: [90, 40], big: true, hit: 32, rail: 'gnd' },
    { id: 'batp', label: 'BAT+', ...at(29.45, 42.45), shape: 'pad', size: [90, 40], big: true, hit: 32, rail: 'vbat' },
    { id: 'capp', label: 'CAP+', ...at(29.05, 38.75), shape: 'round', size: [22, 22], hit: 20, rail: 'vbat', tag: { ...at(26.1, 38.75) } },
    { id: 'capn', label: 'CAP-', ...at(34.05, 38.75), shape: 'round', size: [22, 22], hit: 20, rail: 'gnd', tag: { ...at(37, 40.4) } },
  ]
  const MCU = { M4: [19.55, 17.7], M3: [19.55, 30], M2: [27.55, 13.7], M1: [27.55, 26] }
  const DRIVER = { M4: [19.55, 13.9], M3: [19.55, 26.2], M2: [27.55, 17.5], M1: [27.55, 29.8] }

  return part({
    id: 'egire-er60',
    kind: 'esc',
    ...BRAND,
    model: 'ER60 4-in-1',
    name: 'EGIRE ER60 4-in-1',
    category: 'ESCs',
    blurb: 'Our own 4-in-1 ESC for 5 to 7 inch drones, running the open AM32 firmware. Rev A prototype.',
    specs: ['Designed for 60 A a motor, 3S to 6S', '47 x 44.8 mm, 30.5 mm mounting', '24 power MOSFETs, one processor and gate driver for each motor', 'AM32 firmware, DShot300 and DShot600'],
    w,
    h,
    pads: [...link, ...power, ...motors],
    internal: [
      ['batp', 'ESC.VBAT', 'capp'],
      ['batn', 'ESC.GND', 'capn'],
    ],
    art: {
      kind: 'esc',
      title: 'ER60 4-in-1',
      photo: { front: '/images/boards/er60-esc-front.webp', back: '/images/boards/er60-esc-back.webp' },
      box: { ...at(0, 0), w: 471, h: 449 },
      holes: [],
      plugs: [{ id: 'ESC', edge: 'top', y: 4, h: PLUG_H }],
      features: Object.entries(MCU).map(([m, [x, y]]) => ({ t: 'chip', ...box(x, y, 4, 4), label: ['MCU', m], flat: true })),
      backFeatures: Object.entries(DRIVER).map(([m, [x, y]]) => ({ t: 'chip', ...box(x, y, 4, 4), label: ['DRIVER', m], tip: 'DRIVER', flat: true })),
    },
  })
}

export const EGIRE = [erH7(), er60()]
