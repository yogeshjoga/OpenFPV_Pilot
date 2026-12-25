// A simple model of making one solder joint: how hot the pad gets, how much solder melts on it, and what the joint is like at the end.
// Temperatures in °C, time in seconds, solder in parts of a perfect amount. It is a teaching model, not a measurement.
export const MELTS = 183 // 63/37 tin-lead solder
export const PADS = {
  small: { name: 'Motor pad', heavy: 1.1, best: [330, 370] },
  big: { name: 'XT60 cup', heavy: 4.2, best: [380, 420] },
}
export const COLD = { pad: 25, solder: 0, balls: 0, heat: 0, hot: false }

const TOO_LONG = 5 // seconds above melting before a small pad starts to lift

export function heat(s, { iron, feed, tip, kind }, dt) {
  const p = PADS[kind]
  const pull = iron ? (tip * 0.86 - s.pad) / p.heavy : (25 - s.pad) / (p.heavy * 1.6)
  const pad = s.pad + pull * dt * 1.1
  const n = { ...s, pad, hot: s.hot || pad > MELTS }
  if (feed) {
    if (pad > MELTS + 8) n.solder = Math.min(2.2, s.solder + dt * 0.62)
    else if (iron) n.balls = Math.min(1.6, s.balls + dt * 0.5) // it melts on the iron and never sticks to the pad
  }
  if (iron && pad > MELTS) n.heat = s.heat + dt * (tip > 420 && kind === 'small' ? 2 : 1)
  return n
}

export const LIMIT = (kind) => TOO_LONG * (kind === 'big' ? 1.8 : 1)

// what the finished joint is like, once the iron and the solder are gone
export function judge(s, kind) {
  if (s.solder < 0.05 && s.balls < 0.05) return null
  if (s.solder < 0.05 || s.balls > s.solder) return 'cold'
  if (s.heat > LIMIT(kind)) return 'burnt'
  if (s.solder < 0.6) return 'little'
  if (s.solder > 1.4) return 'much'
  return 'good'
}

export const VERDICTS = {
  good: ['A good joint', 'Smooth and shiny, with sloping sides like a small volcano. The solder has flowed onto the pad and the wire.'],
  cold: ['A cold joint', 'The solder melted on the iron and only sits on top. It looks like a ball and breaks off in flight. Heat the pad first, then feed the solder into the pad.'],
  burnt: ['Too much heat', 'The iron stayed too long. The flux is burnt, and a pad can lift off the board. Work in and out within a few seconds.'],
  little: ['Too little solder', 'The wire is held on one side only. Heat it again and add a little more.'],
  much: ['Too much solder', 'A big blob can touch the next pad and make a short. Take some off with solder wick.'],
}
