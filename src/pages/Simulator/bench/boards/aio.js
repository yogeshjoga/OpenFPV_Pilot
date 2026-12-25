// An all-in-one board: flight controller and 4-in-1 ESC on one board. Its pads are given edge by edge, in
// the order the manual shows them.
import { joinByLabel, part } from './build.js'
import { semantics } from './semantics.js'

const dedupe = () => {
  const seen = new Map()
  return (base) => {
    const n = (seen.get(base) ?? 0) + 1
    seen.set(base, n)
    return n === 1 ? base : `${base}-${n}`
  }
}

/**
 * All-in-one boards are drawn a little larger than the stack boards (12 pixels to the millimetre instead of 9): they carry the
 * pads of two boards on one, and at this size every pad has room for its name and none has to sit on a mounting hole.
 */
export const AIO_MM = 12
const px = (v) => Math.round(v * AIO_MM)

const MOTOR = 34 // along the edge, for each of the three pads of a motor output
const ROW = 20 // along the edge, for each row of signal pads
const BATTERY = 44 // along the edge, for each battery pad
const USB = 72
const DEPTH = [12, 32] // how far in from the edge the outer and the inner signal pad sit

/**
 * Pads laid out along the four edges of the board, in the order a clock goes round it: along the top from left to right, down
 * the right edge, along the bottom from right to left, up the left edge. An edge starts and ends clear of the mounting holes.
 * Each edge lists what sits along it:
 *   { motor: 'M3' }                three pads of one motor output
 *   { pads: ['5V G', 'R2 T2'] }    rows of signal pads, one or two to a row (outer first, '-' for an empty place)
 *   { bat: '+-' }                  the two big battery pads, in the order they come ('+-' or '-+')
 *   { usb: true }                  the USB port
 *   { grow: true }                 empty space: whatever is left
 */
export function onEdges(edges, w, h, corner) {
  const out = []
  let usb = null
  for (const edge of ['top', 'right', 'bottom', 'left']) {
    const items = edges[edge] ?? []
    const flat = edge === 'top' || edge === 'bottom'
    const len = flat ? w : h
    const size = (it) => (it.motor ? 3 * MOTOR : it.pads ? it.pads.length * ROW : it.bat ? 2 * BATTERY : it.usb ? USB : 0)
    const fixed = items.reduce((n, it) => n + size(it), 0)
    const grows = items.filter((it) => it.grow).length
    const share = grows ? Math.max(0, (len - 2 * corner - fixed) / grows) : 0
    const at = (s, depth) => ({ top: [s, depth], right: [w - depth, s], bottom: [w - s, h - depth], left: [depth, h - s] })[edge].map(Math.round)
    let c = corner
    for (const it of items) {
      if (it.grow) c += share
      else if (it.motor) {
        for (let i = 0; i < 3; i++) {
          const [x, y] = at(c + MOTOR / 2 + i * MOTOR, 13)
          out.push({ t: 'motor', label: it.motor, index: i, x, y, dir: flat ? 'h' : 'v' })
        }
      } else if (it.pads) {
        it.pads.forEach((row, r) => {
          row.trim().split(/\s+/).forEach((label, k) => {
            if (label === '-') return
            const [x, y] = at(c + ROW / 2 + r * ROW, DEPTH[k])
            out.push({ t: 'signal', label, x, y })
          })
        })
      } else if (it.bat) {
        ;[...it.bat].forEach((sign, i) => {
          const [x, y] = at(c + BATTERY / 2 + i * BATTERY, 25)
          out.push({ t: 'bat', id: sign === '+' ? 'batp' : 'batn', label: `BAT${sign}`, x, y, dir: flat ? 'h' : 'v' })
        })
      } else if (it.usb) usb = { side: edge, at: at(c + USB / 2, 17) }
      c += size(it)
    }
  }
  return { pads: out, usb }
}

/**
 * spec: {
 *   id, brand, model, blurb, specs: [], source,
 *   mm: [35, 34.3], mount: 25.5, mcu: 'STM32F722',
 *   edges: { top, right, bottom, left }                what sits along each edge, see onEdges
 * }
 */
export function aioBoard(o) {
  const w = px(o.mm[0])
  const h = px(o.mm[1])
  const hx = Math.round((w - px(o.mount)) / 2)
  const hy = Math.round((h - px(o.mount)) / 2)
  const corner = Math.max(hx, hy) + 12
  const laid = onEdges(o.edges, w, h, corner)
  const id = dedupe()
  const pads = laid.pads.map((p) => {
    const { x, y } = p
    if (p.t === 'bat') return { id: p.id, label: p.label, x, y, shape: 'pad', size: p.dir === 'h' ? [40, 40] : [42, 40], big: true, tin: true, hit: 30, ...semantics(p.label, { kind: 'aio', group: 'BAT' }) }
    if (p.t === 'motor') {
      return {
        id: `${p.label.toLowerCase()}${'abc'[p.index]}`,
        label: p.label,
        x,
        y,
        shape: 'pad',
        size: p.dir === 'h' ? [30, 20] : [20, 30],
        hit: 18,
        motor: { group: p.label, index: p.index },
      }
    }
    return { id: id(p.label), label: p.label, x, y, shape: 'pad', size: [17, 17], hit: 15, group: 'PADS', ...semantics(p.label, { kind: 'aio', group: 'PADS' }) }
  })

  // The components fill what the pads, the USB port and the mounting holes leave free: the processor in the middle, a power
  // stage towards each corner (one for each motor), and the smaller parts between them in line with the processor.
  const usb = laid.usb
  const deep = (side) => {
    const reach = pads.map((p) => ({ left: p.x < 60 && p.x + p.size[0] / 2, right: p.x > w - 60 && w - p.x + p.size[0] / 2, top: p.y < 60 && p.y + p.size[1] / 2, bottom: p.y > h - 60 && h - p.y + p.size[1] / 2 })[side] || 0)
    return Math.max(corner - 2, usb?.side === side ? 34 : 0, ...reach) + 8
  }
  const x0 = Math.max(deep('left'), deep('right'))
  const y0 = Math.max(deep('top'), deep('bottom'))
  const cx = w / 2
  const cy = h / 2
  const x1 = w - x0
  const y1 = h - y0
  const fet = { w: 64, h: 44 }
  const chip = 84
  const side = (x0 + cx - chip / 2) / 2 // the middle of the gap between the pads and the processor
  const row = y0 + fet.h / 2
  return part({
    id: o.id,
    kind: 'aio',
    kinds: ['fc', 'esc'],
    brand: o.brand ?? 'GEPRC',
    model: o.model,
    name: `${o.brand ?? 'GEPRC'} ${o.model}`,
    category: 'AIO boards',
    blurb: o.blurb,
    specs: o.specs,
    source: o.source,
    w,
    h,
    pads,
    internal: joinByLabel(pads.filter((p) => !p.motor)),
    // the battery pads power the flight controller side of the board
    power: { vbat: 'batp', gnd: 'batn' },
    art: {
      kind: 'aio',
      title: o.model,
      holes: [[hx, hy], [w - hx, hy], [hx, h - hy], [w - hx, h - hy]],
      radius: 16,
      features: [
        { t: 'chip', x: cx - chip / 2, y: cy - chip / 2, w: chip, h: chip, label: o.mcu },
        { t: 'fet', x: x0, y: y0, ...fet },
        { t: 'fet', x: x1 - fet.w, y: y0, ...fet },
        { t: 'fet', x: x0, y: y1 - fet.h, ...fet },
        { t: 'fet', x: x1 - fet.w, y: y1 - fet.h, ...fet },
        { t: 'chip', x: side - 18, y: cy - 18, w: 36, h: 36, label: 'IMU' },
        { t: 'coil', x: w - side - 19, y: cy - 19, w: 38, h: 38 },
        { t: 'chip', x: cx - 23, y: row - 14, w: 46, h: 28, label: o.specs.some((s) => /blackbox/.test(s)) ? 'FLASH' : 'OSD' },
        ...(usb ? [{ t: 'usb', x: usb.at[0], y: usb.at[1], side: usb.side }] : []),
        { t: 'title', x: cx, y: h - row + 4, text: o.brand ?? 'GEPRC', sub: false },
      ],
      backFeatures: [
        { t: 'ghost', x: cx - chip / 2, y: cy - chip / 2, w: chip, h: chip },
        { t: 'title', x: cx, y: h - row + 4, text: 'BOTTOM', sub: false },
      ],
    },
  })
}
