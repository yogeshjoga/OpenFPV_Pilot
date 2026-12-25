// The multimeter of the Workbench lesson: what the screen shows for a dial position, two probes and the thing being measured.
// Pure logic, no screen. The black lead is always in COM.

export const DIALS = [
  { id: 'off', label: 'OFF' },
  { id: 'dcv', label: 'V ⎓', name: 'DC voltage' },
  { id: 'beep', label: '•)))', name: 'Continuity' },
  { id: 'ohm', label: 'Ω', name: 'Resistance' },
  { id: 'amp', label: '10 A', name: 'Current' },
]

// Things on the bench. A point has a net (points on the same net are joined by metal) and, when there is power, a voltage.
export const CELLS = [3.86, 3.85, 3.86, 3.52, 3.85, 3.86] // the fourth cell is weak
const sum = (n) => CELLS.slice(0, n).reduce((a, b) => a + b, 0)

export const THINGS = {
  battery: {
    live: true,
    points: {
      minus: { name: 'Main minus', volts: 0 },
      plus: { name: 'Main plus', volts: sum(6) },
      ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((n) => [`b${n}`, { name: `Balance pin ${n + 1}`, volts: sum(n) }])),
    },
    ohms: () => null,
  },
  // a board with no battery on it. `fault` joins its two power pads
  board: {
    live: false,
    points: { bat: { name: 'Battery +' }, gnd: { name: 'Battery −' }, five: { name: '5 V pad' }, usb: { name: 'USB shell' } },
    ohms: (a, b, { fault }) => {
      const pair = [a, b].sort().join()
      if (pair === 'gnd,usb') return 0.2
      if (pair === 'bat,gnd' || pair === 'bat,usb') return fault ? 0.3 : 48000
      if (pair === 'five,gnd' || pair === 'five,usb') return 5200
      return 61000
    },
  },
  wires: {
    live: false,
    points: { a1: { name: 'Red wire, left' }, a2: { name: 'Red wire, right' }, c1: { name: 'Black wire, left' }, c2: { name: 'Black wire, right' } },
    ohms: (a, b) => (a[0] !== b[0] ? Infinity : a[0] === 'a' ? 0.2 : Infinity), // the black one is broken inside
  },
}

const ohmText = (r) => (r === Infinity ? 'OL' : r >= 1000 ? `${(r / 1000).toFixed(1)}k` : r.toFixed(1))

// returns { text, beep, danger, note }: `danger` is a mistake that would harm something
export function read({ dial, black, red, thing, fault = false }) {
  if (dial === 'off') return { text: '', note: 'The meter is off. Turn the dial.' }
  const t = THINGS[thing]
  if (!black || !red) {
    const rest = dial === 'dcv' ? '0.00' : dial === 'amp' ? '0.00' : 'OL'
    return { text: rest, note: !black && !red ? 'Now touch two points with the probes.' : `Now place the ${black ? 'red' : 'black'} probe.` }
  }
  if (black === red) return { text: dial === 'dcv' || dial === 'amp' ? '0.00' : '0.0', beep: dial === 'beep', note: 'Both probes are on the same point, so there is nothing between them to measure.' }

  if (t.live) {
    const v = t.points[red].volts - t.points[black].volts
    if (dial === 'dcv') {
      if (Math.abs(v) < 0.005) return { text: '0.00', note: 'These two points are joined, so there is no voltage between them.' }
      return { text: v.toFixed(2), note: v < 0 ? 'The minus sign says the probes are swapped. No harm done: touch plus with red.' : 'That is the voltage between the two points.' }
    }
    if (dial === 'amp') {
      if (Math.abs(v) < 0.005) return { text: '0.00', note: 'There is no voltage between these points, so nothing flows. Still, never touch a battery with the meter on 10 A.' }
      return { text: '----', danger: true, note: 'Stop! On 10 A the meter is like a thick wire. You just short-circuited the battery: sparks, burnt probes and a blown fuse. Never measure current straight across a battery.' }
    }
    return { text: '----', danger: true, note: `Stop! ${dial === 'beep' ? 'Continuity' : 'Resistance'} is only for things without power. A battery always has power. Use DC voltage here.` }
  }

  if (dial === 'dcv') return { text: '0.00', note: 'There is no battery connected, so there is no voltage. To look for a break or a short, use continuity.' }
  if (dial === 'amp') return { text: '0.00', note: 'Nothing flows, because there is no battery. The 10 A setting is not for this job.' }
  const r = t.ohms(black, red, { fault })
  if (dial === 'ohm') return { text: ohmText(r), note: r === Infinity ? 'OL means open line: no connection at all.' : r < 1 ? 'Almost zero: these points are joined by metal.' : 'There is a path, but through parts and not straight through metal.' }
  return r < 30
    ? { text: r.toFixed(1), beep: true, note: 'Beep! These two points are joined.' }
    : { text: 'OL', note: 'No beep: these two points are not joined.' }
}
