// Plans the route of every wire on the bench together, so the whole bench reads like a neat wiring diagram. Plain functions, no React.
//
// A route is a list of corners: [[x, y], ...]. Every stretch runs straight across or straight up and down, and the first and last
// points are the exact places where the wire is soldered. For each wire a handful of possible routes is tried and the cheapest is
// taken: short, few corners, not across a part, not on top of another wire, crossing as few wires as possible.
import { PART_BY_ID, exitOf, padAt } from './catalog.js'

/** The distance between two wires that run side by side. */
export const LANE = 12
/** How far a wire runs straight out of a part before it may turn. */
export const STUB = 22
const LANES = 9
const NEAR = 9 // two wires closer than this look like one

const vertical = (side) => side === 'top' || side === 'bottom'
const DIR = { top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] }
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

/** The space a placed part takes: { x, y, w, h }. A part on its side is as wide as it was tall. */
export function boxOf(node) {
  const part = PART_BY_ID[node.type]
  const onSide = node.turn === 90 || node.turn === 270
  const w = onSide ? part.h : part.w
  const h = onSide ? part.w : part.h
  return { x: node.x + (part.w - w) / 2, y: node.y + (part.h - h) / 2, w, h }
}

/** Where a wire is soldered, and which way it leaves. */
function endOf(node, padId) {
  const part = PART_BY_ID[node.type]
  const pad = part.pads.find((p) => p.id === padId)
  const at = padAt(part, pad, !!node.flip, node.turn ?? 0)
  const side = exitOf(node.type, padId, !!node.flip, node.turn ?? 0)
  // half the width of the pad, measured across the way the wire leaves: that is the room for two wires side by side
  const [pw, ph] = pad.size ?? [pad.hit ?? 14, pad.hit ?? 14]
  return { node: node.id, x: node.x + at.x, y: node.y + at.y, side, room: pad.lead ? 0 : (vertical(side) ? pw : ph) / 2, lead: !!pad.lead }
}

/**
 * Several wires on one pad are soldered side by side on it. The one that lies straightest keeps the middle, the others go to the
 * side their part is on.
 */
function shareThePads(wires) {
  const byPad = new Map()
  for (const w of wires) {
    for (const [mine, other] of [[w.from, w.to], [w.to, w.from]]) {
      const key = `${mine.node}:${mine.pad}`
      if (!byPad.has(key)) byPad.set(key, [])
      byPad.get(key).push({ mine, other })
    }
  }
  for (const list of byPad.values()) {
    if (list.length < 2) continue
    const axis = vertical(list[0].mine.side) ? 'x' : 'y'
    const offset = ({ mine, other }) => other[axis] - mine[axis]
    list.sort((p, q) => Math.abs(offset(p)) - Math.abs(offset(q)))
    const step = clamp(list[0].mine.room - 6, 5, 18)
    const used = { left: 0, right: 0 }
    list.slice(1).forEach((item) => {
      const way = offset(item) < 0 ? 'left' : 'right'
      used[way] += 1
      item.shift = (way === 'left' ? -1 : 1) * step * used[way]
      item.axis = axis
    })
    for (const { mine, shift } of list) if (shift) mine[axis] += shift
  }
}

/** Points that add nothing (a double point, or the middle of a straight stretch) are taken out. */
export function tidy(points) {
  const out = []
  for (const p of points) {
    const a = out[out.length - 2]
    const b = out[out.length - 1]
    if (b && Math.abs(b[0] - p[0]) < 0.5 && Math.abs(b[1] - p[1]) < 0.5) continue
    if (a && b && ((Math.abs(a[0] - b[0]) < 0.5 && Math.abs(b[0] - p[0]) < 0.5 && (b[1] - a[1]) * (p[1] - b[1]) > 0) || (Math.abs(a[1] - b[1]) < 0.5 && Math.abs(b[1] - p[1]) < 0.5 && (b[0] - a[0]) * (p[0] - b[0]) > 0))) out.pop()
    out.push(p)
  }
  return out
}

/** The possible routes of one wire. */
function candidates(s, t, boxes) {
  const list = []
  const [sdx, sdy] = DIR[s.side]
  const [tdx, tdy] = DIR[t.side]
  const sv = vertical(s.side)
  const tv = vertical(t.side)
  const S = [s.x, s.y]
  const T = [t.x, t.y]
  // nearly in line: straight across, the small difference is taken up by the pad
  if (sv === tv && s.side !== t.side && Math.abs(sv ? s.x - t.x : s.y - t.y) <= 3) list.push([S, T])
  const out = (e, dx, dy, k) => [e.x + dx * (STUB + k * LANE), e.y + dy * (STUB + k * LANE)]

  if (sv !== tv) list.push(sv ? [S, [s.x, t.y], T] : [S, [t.x, s.y], T])
  const around = (axis) => boxes.flatMap((b) => (axis === 'x' ? [[b.x, -1], [b.x + b.w, 1]] : [[b.y, -1], [b.y + b.h, 1]]))
  for (let k = 0; k < LANES; k++) {
    const [s1x, s1y] = out(s, sdx, sdy, k)
    const [t1x, t1y] = out(t, tdx, tdy, k)
    const lane = (k - (LANES - 1) / 2) * LANE
    if (sv && tv) {
      for (const c of [(s.y + t.y) / 2 + lane, s1y, t1y]) list.push([S, [s.x, c], [t.x, c], T])
      for (const [edge, way] of around('x')) {
        const d = edge + way * (STUB + k * LANE)
        list.push([S, [s.x, s1y], [d, s1y], [d, t1y], [t.x, t1y], T])
      }
    } else if (!sv && !tv) {
      for (const c of [(s.x + t.x) / 2 + lane, s1x, t1x]) list.push([S, [c, s.y], [c, t.y], T])
      for (const [edge, way] of around('y')) {
        const d = edge + way * (STUB + k * LANE)
        list.push([S, [s1x, s.y], [s1x, d], [t1x, d], [t1x, t.y], T])
      }
    } else if (sv) {
      // up or down, across, then in from the side
      list.push([S, [s.x, s1y], [t1x, s1y], [t1x, t.y], T])
      for (const [edge, way] of around('x')) {
        const d = edge + way * (STUB + k * LANE)
        list.push([S, [s.x, s1y], [d, s1y], [d, t.y], T])
      }
    } else {
      list.push([S, [s1x, s.y], [s1x, t1y], [t.x, t1y], T])
      for (const [edge, way] of around('x')) {
        const d = edge + way * (STUB + k * LANE)
        list.push([S, [d, s.y], [d, t1y], [t.x, t1y], T])
      }
    }
  }
  // a wire leaves each end the way the pad or lead points, never back over its own part
  return list.map(tidy).filter((p) => {
    if (p.length < 2) return false
    const a = p[0]
    const b = p[1]
    const y = p[p.length - 2]
    const z = p[p.length - 1]
    return (b[0] - a[0]) * sdx + (b[1] - a[1]) * sdy > 0 && (y[0] - z[0]) * tdx + (y[1] - z[1]) * tdy > 0
  })
}

const segments = (points) => points.slice(1).map((p, i) => [points[i], p])
const span = (a, b, i) => (a[i] < b[i] ? [a[i], b[i]] : [b[i], a[i]])

/** How much of a stretch lies inside a box. */
function inside([a, b], box) {
  const [x0, x1] = span(a, b, 0)
  const [y0, y1] = span(a, b, 1)
  const w = Math.min(x1, box.x + box.w) - Math.max(x0, box.x)
  const h = Math.min(y1, box.y + box.h) - Math.max(y0, box.y)
  return w < 0 || h < 0 ? 0 : Math.max(w, h)
}

/** What it costs to put a stretch next to a stretch of another wire: a lot if they run on top of each other, some if they cross. */
function clash([a, b], [c, d]) {
  const ah = Math.abs(a[1] - b[1]) < 0.5
  const ch = Math.abs(c[1] - d[1]) < 0.5
  if (ah === ch) {
    const i = ah ? 0 : 1
    const j = ah ? 1 : 0
    if (Math.abs(a[j] - c[j]) >= NEAR) return 0
    const [p0, p1] = span(a, b, i)
    const [q0, q1] = span(c, d, i)
    const shared = Math.min(p1, q1) - Math.max(p0, q0)
    return shared > 2 ? 400 + shared * 6 : 0
  }
  const [across, upright] = ah ? [[a, b], [c, d]] : [[c, d], [a, b]]
  const [x0, x1] = span(...across, 0)
  const [y0, y1] = span(...upright, 1)
  const x = upright[0][0]
  const y = across[0][1]
  return x > x0 && x < x1 && y > y0 && y < y1 ? 130 : 0
}

function cheapest(wire, boxes, placed) {
  let best = null
  let bestCost = Infinity
  for (const points of candidates(wire.from, wire.to, boxes)) {
    const segs = segments(points)
    let cost = (points.length - 2) * 26
    for (const [a, b] of segs) cost += Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])
    segs.forEach((seg, i) => {
      for (const box of boxes) {
        const end = (i === 0 && box.id === wire.from.node) || (i === segs.length - 1 && box.id === wire.to.node)
        // the first and last stretch lie on the pad's own board on the way out; anywhere else a wire keeps off the parts
        const over = inside(seg, box)
        if (over > (end ? 70 : 0)) cost += (end ? 0 : 300) + over * 5
      }
    })
    if (cost >= bestCost) continue
    for (const other of placed) {
      for (const seg of segs) for (const o of other) cost += clash(seg, o)
      if (cost >= bestCost) break
    }
    if (cost < bestCost) {
      best = points
      bestCost = cost
    }
  }
  return best ?? [[wire.from.x, wire.from.y], [wire.to.x, wire.to.y]]
}

/**
 * The routes of all the wires.
 * `nodes`: [{ id, type, x, y, flip?, turn? }]   `wires`: [{ id, a: 'node:pad', b: 'node:pad' }]   Returns { [wireId]: [[x, y], ...] }
 */
export function routeAll(nodes, wires) {
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const boxes = nodes.map((n) => ({ id: n.id, ...boxOf(n) }))
  const ends = (key) => {
    const [nodeId, pad] = key.split(':')
    return { ...endOf(byId.get(nodeId), pad), pad }
  }
  const list = wires.map((w) => ({ id: w.id, from: ends(w.a), to: ends(w.b) }))
  shareThePads(list)
  // the wires with the shortest way to go choose first, so the easy ones stay straight and the long ones go round them
  const far = (w) => Math.abs(w.from.x - w.to.x) + Math.abs(w.from.y - w.to.y)
  const out = {}
  const placed = []
  const order = [...list].sort((p, q) => far(p) - far(q) || (p.id < q.id ? -1 : 1))
  for (const wire of order) {
    const points = cheapest(wire, boxes, placed)
    out[wire.id] = points
    wire.segs = segments(points)
    placed.push(wire.segs)
  }
  // once more, now that every wire knows where the others run
  for (const wire of order) {
    const points = cheapest(wire, boxes, placed.filter((p) => p !== wire.segs))
    placed[placed.indexOf(wire.segs)] = wire.segs = segments(points)
    out[wire.id] = points
  }
  return out
}

/** The corners as an SVG path, each corner rounded. */
export function roundedPath(points, radius = 12) {
  const f = (n) => Math.round(n * 100) / 100
  let d = `M ${f(points[0][0])} ${f(points[0][1])}`
  for (let i = 1; i < points.length - 1; i++) {
    const [a, b, c] = [points[i - 1], points[i], points[i + 1]]
    const before = Math.hypot(b[0] - a[0], b[1] - a[1])
    const after = Math.hypot(c[0] - b[0], c[1] - b[1])
    const r = Math.min(radius, before / 2, after / 2)
    if (r < 0.5) {
      d += ` L ${f(b[0])} ${f(b[1])}`
      continue
    }
    const p = [b[0] + ((a[0] - b[0]) / before) * r, b[1] + ((a[1] - b[1]) / before) * r]
    const q = [b[0] + ((c[0] - b[0]) / after) * r, b[1] + ((c[1] - b[1]) / after) * r]
    d += ` L ${f(p[0])} ${f(p[1])} Q ${f(b[0])} ${f(b[1])} ${f(q[0])} ${f(q[1])}`
  }
  const z = points[points.length - 1]
  return `${d} L ${f(z[0])} ${f(z[1])}`
}

// Every wire asks for its route on each redraw; the plan is worked out once for each arrangement of the bench.
let last = { key: null, routes: null }
/** The same, from the flow's nodes and edges, remembered until something moves. */
export function flowRoutes(nodes, edges) {
  const ns = nodes.filter((n) => PART_BY_ID[n.data?.type]).map((n) => ({ id: n.id, type: n.data.type, x: n.position.x, y: n.position.y, flip: n.data.flip, turn: n.data.turn }))
  const ids = new Set(ns.map((n) => n.id))
  const ws = edges.filter((e) => ids.has(e.source) && ids.has(e.target)).map((e) => ({ id: e.id, a: `${e.source}:${e.sourceHandle}`, b: `${e.target}:${e.targetHandle}` }))
  const key = `${ns.map((n) => `${n.id},${n.type},${Math.round(n.x)},${Math.round(n.y)},${n.flip ? 1 : 0},${n.turn ?? 0}`).join(';')}|${ws.map((w) => `${w.id},${w.a},${w.b}`).join(';')}`
  if (last.key !== key) last = { key, routes: routeAll(ns, ws) }
  return last.routes
}
