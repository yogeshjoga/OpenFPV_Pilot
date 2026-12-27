// The smoke stopper of the Workbench lesson: what happens at the first power-up, with one and without. Pure logic, no screen.

export const LIMIT = 2 // amps; a stopper for 5-inch drones cuts off above this
export const CUT = 3 // thousandths of a second until it has cut off a short

export const BUILDS = [
  { id: 'good', label: 'A good build', amps: 0.4 },
  { id: 'bridge', label: 'Solder joins plus and minus', amps: 150 },
  { id: 'spin', label: 'A good build, all four motors running', amps: 5 },
]
export const WAYS = [
  { id: 'bare', label: 'Straight from the battery' },
  { id: 'box', label: 'Through a smoke stopper' },
]

const SAYS = {
  'good-bare': ['Nothing burns, this time.', 'The drone wakes up. But you only knew that it was safe after you had plugged in.'],
  'good-box': ['Green light.', 'The boards wake up and take less than half an amp, so plus and minus are not joined. Unplug, take the stopper out, and go on without it.'],
  'bridge-bare': ['The board burns.', 'More than 100 A rushes through the blob of solder. It smokes long before you can pull the plug.'],
  'bridge-box': ['Red light, no smoke.', `The stopper cut the current after about ${CUT} thousandths of a second. Unplug the battery and look for the blob.`],
  'spin-bare': ['The motors turn.', 'For the battery and the ESC, 5 A is very little.'],
  'spin-box': ['Red light, but nothing is broken.', `Four motors together want more than ${LIMIT} A, so the stopper cuts them off too. It is made for the first power-up, not for flying.`],
}

/** build: id of BUILDS, way: id of WAYS -> { amps that flow, light: ok, short or null, cut, burnt, title, say } */
export function power({ build, way }) {
  const { amps } = BUILDS.find((b) => b.id === build)
  const cut = way === 'box' && amps > LIMIT
  const [title, say] = SAYS[`${build}-${way}`]
  return { amps: cut ? 0 : amps, light: way === 'box' ? (cut ? 'short' : 'ok') : null, cut, burnt: !cut && amps > 100, title, say }
}
