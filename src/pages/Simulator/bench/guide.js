// The "Guide me" line of a lesson: which joint to make next. Plain functions, no React.
import { PART_BY_ID, padOf } from './catalog.js'
import { padTip } from './tips.js'

const split = (key) => key.split(':')

/** Are two pads of one part the same copper (every GND of a flight controller, BAT and BAT+ of an ESC)? */
export function sameCopper(type, padA, padB) {
  return padA === padB || (PART_BY_ID[type]?.internal ?? []).some((group) => group.includes(padA) && group.includes(padB))
}

/**
 * The next joint of a lesson, or null when every joint is made.
 * Returns { a, b, step, total, wrong }: join pad `a` to pad `b`. `wrong` is the id of a wire that has to come off first.
 */
export function nextJoint(lesson, nodes, wires) {
  const typeOf = Object.fromEntries(nodes.map((n) => [n.id, n.type]))
  const list = lesson.solution.filter((s) => lesson.solutionIsComplete || !lesson.prewired.some((p) => p.a === s.a && p.b === s.b))
  const at = (key) => wires.filter((w) => w.a === key || w.b === key)
  const otherEnd = (w, key) => (w.a === key ? w.b : w.a)
  let done = 0
  let next = null
  for (const s of list) {
    const [nodeB, padB] = split(s.b)
    const mine = at(s.a)
    const right = mine.some((w) => {
      const [n, p] = split(otherEnd(w, s.a))
      if (n !== nodeB) return false
      const pad = padOf(typeOf[n], p)
      // the three wires of a motor may go to the three pads of an output in any order, and to any output
      if (typeOf[split(s.a)[0]] === 'motor') return !!pad?.motor
      return sameCopper(typeOf[n], p, padB)
    })
    if (right) {
      done += 1
      continue
    }
    next ??= { ...s, wrong: mine[0]?.id ?? null }
  }
  if (!next) return null
  // a motor pad that already has a wire on it: the next free pad of the same output
  const target = padOf(typeOf[split(next.b)[0]], split(next.b)[1])
  if (target?.motor && at(next.b).length) {
    const [node] = split(next.b)
    const free = PART_BY_ID[typeOf[node]].pads.filter((p) => p.motor?.group === target.motor.group).find((p) => !at(`${node}:${p.id}`).length)
    if (free) next = { ...next, b: `${node}:${free.id}` }
  }
  return { ...next, step: done + 1, total: list.length }
}

/** What to call a pad in a sentence: { name, on, color }. `label` is the name of the placed part. */
export function sayPad(type, padId, label) {
  const part = PART_BY_ID[type]
  const pad = padOf(type, padId)
  const name = pad.role ? padTip(part, pad).title : pad.lead && !/wire/i.test(pad.label) ? `${pad.label} wire` : pad.label
  return { name, on: label ?? part.name, color: pad.lead?.color ?? null }
}
