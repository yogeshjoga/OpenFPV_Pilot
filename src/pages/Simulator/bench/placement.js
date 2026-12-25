import { PART_BY_ID, exitOf, isKind, padAt } from './catalog.js'

/** The first spot, spiralling out from `centre`, where a part of this size does not sit on top of another. */
export function freeSpot(centre, part, placed) {
  const gap = 36
  const clear = (x, y) =>
    placed.every((n) => {
      const other = PART_BY_ID[n.data.type]
      return x + part.w + gap <= n.position.x || n.position.x + other.w + gap <= x || y + part.h + gap <= n.position.y || n.position.y + other.h + gap <= y
    })
  const x0 = centre.x - part.w / 2
  const y0 = centre.y - part.h / 2
  for (let ring = 0; ring < 40; ring++) {
    for (let step = 0; step < Math.max(1, ring * 8); step++) {
      const angle = (step / Math.max(1, ring * 8)) * Math.PI * 2
      const x = x0 + Math.cos(angle) * ring * 60
      const y = y0 + Math.sin(angle) * ring * 60
      if (clear(x, y)) return { x, y }
    }
  }
  return { x: x0, y: y0 }
}

/**
 * A tidy arrangement of a whole build, like a wiring diagram, chosen so that the wires run straight: the ESC in the middle, each motor
 * directly in line with the output it is wired to, the flight controller above with its plug over the plug of the ESC, the camera, VTX,
 * receiver and GPS above and beside the flight controller, and underneath the capacitor with the battery below it.
 * `nodes`: [{ id, type }]   `wires`: [{ a: 'node:pad', b: 'node:pad' }]   Returns { [id]: { x, y } }
 */
export function tidyLayout(nodes, wires) {
  const at = {}
  // an AIO sits where the ESC sits
  const kindOf = (n) => (isKind(n.type, 'esc') ? 'esc' : isKind(n.type, 'fc') ? 'fc' : (PART_BY_ID[n.type]?.kind ?? n.type))
  const sizeOf = (n) => PART_BY_ID[n.type] ?? { w: 150, h: 150 }
  const of = (kind) => nodes.filter((n) => kindOf(n) === kind)
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const spot = (n, padId) => padAt(PART_BY_ID[n.type], PART_BY_ID[n.type].pads.find((p) => p.id === padId), !!n.flip)
  const exit = (n, padId) => exitOf(n.type, padId, !!n.flip)
  // the wires from one part to another: [{ mine: padId, theirs: padId }]
  const between = (n, other) =>
    wires.flatMap((w) => {
      const [a, pa] = w.a.split(':')
      const [b, pb] = w.b.split(':')
      if (a === n.id && b === other.id) return [{ mine: pa, theirs: pb }]
      if (b === n.id && a === other.id) return [{ mine: pb, theirs: pa }]
      return []
    })
  const mean = (list) => list.reduce((s, v) => s + v, 0) / list.length
  const DIR = { top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] }

  const board = of('esc')[0] ?? { id: '', type: 'esc' }
  const size = PART_BY_ID[board.type]
  of('esc').forEach((n, i) => (at[n.id] = { x: 0, y: (size.h + 460) * i }))

  // ---- motors: the middle wire of the motor in line with the middle pad of its output ----
  const motor = PART_BY_ID.motor
  const tip = motor.pads[1].y - motor.h / 2
  const REACH = 130
  const slotFor = (g) => {
    const pad = `${g.toLowerCase()}b`
    const p = spot(board, pad)
    const [dx, dy] = DIR[exit(board, pad)]
    return { x: Math.round(p.x + dx * (REACH + tip) - motor.w / 2), y: Math.round(p.y + dy * (REACH + tip) - motor.h / 2) }
  }
  const free = ['M4', 'M2', 'M3', 'M1']
  const groupOf = (m) => between(m, board).map((w) => /^(m[1-4])[abc]$/.exec(w.theirs)?.[1].toUpperCase()).find(Boolean) ?? null
  const motors = of('motor')
  for (const m of motors) {
    const g = groupOf(m)
    if (!g || !free.includes(g)) continue
    at[m.id] = slotFor(g)
    free.splice(free.indexOf(g), 1)
  }
  let extra = 0
  for (const m of motors) {
    if (at[m.id]) continue
    const g = free.shift()
    at[m.id] = g ? slotFor(g) : { x: -640, y: (motor.h + 30) * extra++ }
  }

  // ---- flight controller: above the ESC, plug over plug ----
  of('fc').forEach((n, i) => {
    const fc = sizeOf(n)
    const links = between(n, board)
    const x = links.length ? mean(links.map((l) => spot(board, l.theirs).x - spot(n, l.mine).x)) : (size.w - fc.w) / 2
    // plugs that do not face each other cannot be put in line: centre the board instead
    const facing = links.length && links.every((l) => exit(n, l.mine) === 'bottom')
    at[n.id] = { x: Math.round(facing ? x : (size.w - fc.w) / 2), y: -(fc.h + 120) * (i + 1) }
  })

  // ---- battery and capacitor: straight below the battery pads ----
  const below = exit(board, 'batp') === 'bottom' && exit(board, 'batn') === 'bottom'
  const middle = below ? (spot(board, 'batp').x + spot(board, 'batn').x) / 2 : -190
  const capH = PART_BY_ID.capacitor.h
  of('capacitor').forEach((n, i) => (at[n.id] = { x: Math.round(middle - sizeOf(n).w / 2) + (below ? 260 * i : 150 + 130 * i), y: size.h + 40 }))
  of('battery').forEach((n, i) => (at[n.id] = { x: Math.round(middle - sizeOf(n).w / 2) + 240 * i, y: size.h + 40 + (below ? capH + 64 : 0) }))

  // ---- the small parts: beside the flight controller, just above the pads they are wired to, so each wire turns only once ----
  const host = of('fc')[0] ?? board
  const hostAt = at[host.id] ?? { x: 0, y: 0 }
  const hostSize = PART_BY_ID[host.type]
  const small = nodes
    .filter((n) => !at[n.id])
    .map((n) => {
      const links = between(n, host).filter((l) => ['left', 'right'].includes(exit(host, l.theirs)))
      const usual = ['camera', 'vtx'].includes(kindOf(n)) ? 'left' : 'right'
      const side = links.length ? exit(host, links[0].theirs) : usual
      const pads = links.map((l) => spot(host, l.theirs).y)
      const order = { vtx: 0, receiver: 0, camera: 1, gps: 1 }[kindOf(n)] ?? 2
      return { n, side, top: pads.length ? Math.min(...pads) : 90 + order * 60 }
    })
    .sort((p, q) => p.top - q.top)
  const taken = { left: 0, right: 0 }
  for (const { n, side, top } of small) {
    const s = sizeOf(n)
    const away = 70 + taken[side]
    at[n.id] = { x: Math.round(side === 'left' ? hostAt.x - away - s.w : hostAt.x + hostSize.w + away), y: Math.round(hostAt.y + Math.min(top, 100) - 44 - s.h) }
    taken[side] += s.w + 50
  }

  // ---- nothing may sit on top of anything else: what does is moved outwards until it is clear ----
  const box = (n) => ({ ...at[n.id], w: sizeOf(n).w, h: sizeOf(n).h })
  const GAP = 24
  const hits = (p, q) => p.x < q.x + q.w + GAP && q.x < p.x + p.w + GAP && p.y < q.y + q.h + GAP && q.y < p.y + p.h + GAP
  const fixed = [...of('esc'), ...of('fc'), ...motors]
  const loose = [...of('capacitor'), ...of('battery'), ...small.map((s) => s.n)]
  const settled = fixed.map(box)
  for (const n of loose) {
    const down = ['battery', 'capacitor'].includes(kindOf(n))
    const way = down ? [0, 1] : [small.find((s) => s.n === n).side === 'left' ? -1 : 1, 0]
    for (let i = 0; i < 200 && settled.some((o) => hits(box(n), o)); i++) at[n.id] = { x: at[n.id].x + way[0] * 20, y: at[n.id].y + way[1] * 20 }
    settled.push(box(n))
  }
  return Object.fromEntries(nodes.map((n) => [byId.get(n.id).id, at[n.id]]))
}

/**
 * Which way each motor faces: its wires point at the nearest ESC, so a motor to the left of the ESC has its wires pointing right,
 * a motor to the right has them pointing left, one above has them pointing down and one below up.
 * `nodes`: flow nodes ({ id, position, data: { type } }). Returns { [motorId]: turn }, a turn being 0, 90, 180 or 270 degrees clockwise
 * (a motor is drawn with its wires pointing down when it is not turned).
 */
export function motorTurns(nodes) {
  const centre = (n) => {
    const part = PART_BY_ID[n.data.type]
    return { x: n.position.x + part.w / 2, y: n.position.y + part.h / 2 }
  }
  const escs = nodes.filter((n) => isKind(n.data.type, 'esc'))
  const out = {}
  if (!escs.length) return out
  for (const n of nodes) {
    if (n.data.type !== 'motor') continue
    const m = centre(n)
    const near = escs.map((e) => ({ c: centre(e) })).sort((a, b) => Math.hypot(a.c.x - m.x, a.c.y - m.y) - Math.hypot(b.c.x - m.x, b.c.y - m.y))[0].c
    const dx = near.x - m.x
    const dy = near.y - m.y
    out[n.id] = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 270 : 90) : dy > 0 ? 0 : 180
  }
  return out
}

/** The nodes with every motor turned to face its ESC (the same objects for the ones that do not change). */
export const withMotorTurns = (nodes) => {
  const turns = motorTurns(nodes)
  return nodes.map((n) => (turns[n.id] === undefined || (n.data.turn ?? 0) === turns[n.id] ? n : { ...n, data: { ...n.data, turn: turns[n.id] || undefined } }))
}
