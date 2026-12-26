// The order in which our 5-inch drone goes together, and how each part comes in. Lengths are millimetres in the drone's own frame:
// x to the nose, y to the left, z up. No three.js here, so the plan can be tested on its own.
//
// parts: which parts of the model arrive ([pattern, where from, seconds after the step starts]).
// view: where the camera stands. turn = degrees round from the nose (0 looks at the nose, 90 at its left side), up = degrees above the
//       floor, far = distance, at = the point it looks at.
// tags: names with a line to the part: [name, point on the part, where the name stands from there].
export const FLY = 1.15 // seconds one part needs to come in

export const STEPS = [
  {
    id: 'frame', title: 'Bottom plate', seconds: 4,
    text: 'Everything starts with one carbon plate. It is the skeleton: four arms and a middle, cut from a single 5 mm sheet, 240 mm from motor to motor.',
    tip: 'Look along each arm before you begin. A crack or loose layers means a new plate.',
    specs: [['Material', '5 mm carbon'], ['Motor to motor', '240 mm']],
    parts: [[/Bottom plate/, [0, 0, 150], 0], [/Landing feet/, [0, 0, -60], 1.2], [/Bottom screws/, [0, 0, -80], 1.7]],
    view: { turn: 38, up: 34, far: 430, at: [0, 0, 6] },
    tags: [['Carbon plate', [52, 52, 5], [-10, 62, 34]], ['Rubber foot', [84, -84, 0], [30, -20, 40]]],
  },
  {
    id: 'standoffs', title: 'Four standoffs', seconds: 3.6,
    text: 'Four aluminium posts stand at the corners of the body. Later they carry the top plate, and the space between the plates is where the electronics live.',
    tip: 'Put a drop of blue threadlocker on metal screws. Vibration undoes them otherwise.',
    specs: [['Post', 'M3 × 30 mm'], ['Screws', 'M3 × 8']],
    parts: [[/Standoff M3x30$/, [0, 0, 130], 0.1], [/Standoff M3x30 \(1\)/, [0, 0, 130], 0.35], [/Standoff M3x30 \(2\)/, [0, 0, 130], 0.6], [/Standoff M3x30 \(3\)/, [0, 0, 130], 0.85]],
    view: { turn: 62, up: 24, far: 300, at: [0, 0, 16] },
    tags: [['Aluminium standoff', [44, 18, 28], [40, -34, 16]]],
  },
  {
    id: 'motors', title: 'Four motors', seconds: 5,
    text: 'A 2207 motor goes on the end of each arm. 22 is the width of its stator and 07 the height, in millimetres. Four M3 screws hold each one from below, and its three wires run in along the arm.',
    tip: 'Turn each motor by hand. If it scrapes, a screw is too long and touches the copper.',
    specs: [['Size', '2207, 1850 KV'], ['Weight', '41 g each'], ['Screws', 'M3 × 6 to 8']],
    parts: [[/^Motor 2207:1/, [-60, -60, 110], 0.1], [/^Motor 2207:2/, [60, -60, 110], 0.55], [/^Motor 2207:3/, [-60, 60, 110], 1], [/^Motor 2207:4/, [60, 60, 110], 1.45]],
    view: { turn: 30, up: 28, far: 400, at: [10, 0, 14] },
    tags: [['2207 motor', [85, 85, 24], [-24, 40, 42]], ['Three wires', [50, -50, 7], [30, 26, 58]]],
  },
  {
    id: 'esc', title: 'The ESC, and the soldering', seconds: 6,
    text: 'The ESC turns battery current into motion: one speed controller for each motor, all four on one board. The motor wires go to its edges, three to a motor. The thick battery lead and a capacitor go to the two big pads.',
    tip: 'Red to plus, black to minus. Look twice: a swapped lead destroys the board at once.',
    specs: [['Board', '4-in-1, 60 A class'], ['Battery', '3S to 6S'], ['Capacitor', '470 µF, 35 V']],
    parts: [[/Stack bolt/, [0, 0, -70], 0], [/Grommet( \((2|4|6)\))?$/, [0, 0, 90], 0.5], [/ER60/, [0, 0, 130], 0.9], [/^Motor leads/, [0, 0, 70], 2], [/XT60 power lead/, [-140, 40, 40], 2.6], [/Capacitor/, [-90, 0, 90], 3.1]],
    view: { turn: 146, up: 40, far: 235, at: [-10, 0, 12] },
    tags: [['4-in-1 ESC', [4, 0, 13], [34, 16, 44]], ['Capacitor', [-28, 2, 28], [-6, -34, 34]], ['XT60 plug', [-57, 14, 48], [-40, -44, -24]], ['Motor wires', [6, 20, 12], [16, 40, 50]]],
  },
  {
    id: 'fc', title: 'Flight controller', seconds: 4,
    text: 'The brain sits above the ESC on soft rubber. Its motion sensor measures every tilt thousands of times a second, and the processor tells each motor what to do.',
    tip: 'The arrow on the board points to the nose. The rubber should be snug, not squashed flat.',
    specs: [['Processor', 'STM32H743, 480 MHz'], ['Motion sensor', 'ICM-42688-P'], ['Holes', '30.5 × 30.5 mm']],
    parts: [[/Grommet \((1|3|5|7)\)$/, [0, 0, 90], 0], [/ER-H7/, [0, 0, 130], 0.5]],
    view: { turn: 40, up: 42, far: 215, at: [0, 0, 18] },
    tags: [['Flight controller', [8, 8, 21], [-22, 46, 34]], ['Soft rubber mount', [15, -15, 17], [30, -30, 20]]],
  },
  {
    id: 'vtx', title: 'Video transmitter', seconds: 3.6,
    text: 'It takes the camera picture and sends it to your goggles by radio, on 5.8 GHz. It works hard and gets hot, so the metal case has fins and wants moving air.',
    tip: 'Never switch it on without its antenna. The power has nowhere to go and burns the chip.',
    specs: [['Band', '5.8 GHz'], ['Cooling', 'Metal case with fins']],
    parts: [[/Video transmitter/, [0, 0, 130], 0.2]],
    view: { turn: 125, up: 34, far: 220, at: [0, 0, 24] },
    tags: [['Video transmitter', [0, 10, 33], [18, 34, 34]]],
  },
  {
    id: 'receiver', title: 'Receiver', seconds: 4,
    text: 'The drone\'s ear. It hears your radio and passes your stick movements to the flight controller over four thin wires.',
    tip: 'TX on one board goes to RX on the other. One talks, the other listens.',
    specs: [['System', 'ExpressLRS, 2.4 GHz'], ['Wires', '5 V, GND, TX, RX']],
    parts: [[/ELRS/, [-120, 0, 60], 0.1], [/Receiver wires/, [0, 0, 70], 1.2]],
    view: { turn: 212, up: 38, far: 215, at: [-20, 0, 12] },
    tags: [['Receiver', [-33, -5, 7], [-46, 26, -6]]],
  },
  {
    id: 'camera', title: 'Camera', seconds: 4.4,
    text: 'Your eyes in the air. It sits between two carbon side plates, tilted up, because the drone leans forward when it flies fast.',
    tip: 'Start with 15 to 20 degrees of tilt. This one is set to 30, for quick flying.',
    specs: [['Size', '19 mm wide'], ['Tilt here', '30°'], ['Screws', 'M2']],
    parts: [[/Camera side plate 2mm$/, [30, -110, 0], 0], [/Camera side plate 2mm \(1\)/, [30, 110, 0], 0.15], [/FPV camera/, [160, 0, 20], 0.8], [/Camera cable/, [0, 0, 70], 1.7]],
    view: { turn: 24, up: 16, far: 235, at: [30, 0, 20] },
    tags: [['FPV camera', [54, -4, 29], [22, -36, 24]], ['Side plate', [44, 11.8, 32], [-6, 44, 26]]],
  },
  {
    id: 'antenna', title: 'Antennas', seconds: 4.4,
    text: 'A soft printed holder slides over the rear posts. The video antenna points up and back out of it, and the T-shaped receiver antenna lies across it. Carbon blocks radio, so both stand clear of the frame.',
    tip: 'Bend each antenna every way it can go. It must never reach a propeller.',
    specs: [['Holder', 'Printed TPU, bends in a crash'], ['Video', '5.8 GHz'], ['Control', '2.4 GHz']],
    parts: [[/Printed antenna holder/, [-70, 0, 90], 0], [/Lollipop antenna/, [-110, 0, 110], 0.9], [/Antenna cable/, [0, 0, 60], 1.5], [/Receiver antenna/, [-120, 0, 0], 1.9]],
    view: { turn: 142, up: 20, far: 285, at: [-36, 0, 28] },
    tags: [['Video antenna', [-82, 0, 60], [-4, 32, 22]], ['Receiver antenna', [-51, -28, 15], [-26, -30, 14]]],
  },
  {
    id: 'top', title: 'Top plate and GPS', seconds: 4.4,
    text: 'The lid. Two plates and four posts make a box that is far stiffer than either plate alone. A small GPS goes at the front with a clear view of the sky.',
    tip: 'Check that no wire is trapped before you tighten, and tighten the screws crosswise.',
    specs: [['Plate', '2.5 mm carbon'], ['Screws', 'M3 × 8']],
    parts: [[/Top plate/, [0, 0, 150], 0], [/Top screws/, [0, 0, 130], 0.9], [/^GPS/, [60, 0, 110], 1.6]],
    view: { turn: 48, up: 36, far: 300, at: [0, 0, 30] },
    tags: [['Top plate', [-14, 20, 37.5], [-10, 46, 30]], ['GPS', [44, 0, 45], [30, -18, 34]]],
  },
  {
    id: 'props', title: 'Propellers', seconds: 5.4,
    text: 'Four 5.1-inch propellers, two for each direction. Neighbours turn opposite ways, so their twists cancel and the drone does not spin. A lock nut holds each one.',
    tip: 'On the bench, propellers always go on last. Any power test before this is done without them.',
    specs: [['Size', '5.1 × 4.3 in, 3 blades'], ['Weight', '3.2 g each'], ['Nut', 'M5 with nylon ring']],
    parts: [[/^Prop 5\.1in:1/, [0, 0, 120], 0.1], [/^Prop 5\.1in:2/, [0, 0, 120], 0.45], [/^Prop 5\.1in:3/, [0, 0, 120], 0.8], [/^Prop 5\.1in:4/, [0, 0, 120], 1.15], [/^Nut:/, [0, 0, 90], 2]],
    view: { turn: 34, up: 36, far: 440, at: [0, 0, 20] },
    tags: [['Turns clockwise', [85, 85, 34], [-6, 54, -18]], ['Turns anticlockwise', [85, -85, 34], [24, -36, 44]]],
  },
  {
    id: 'battery', title: 'Battery and strap', seconds: 5,
    text: 'The battery rides on top, on a rubber pad, and the strap goes round it through the slots in the plate. Its XT60 plug meets the drone\'s own. The thin white plug is only for charging.',
    tip: 'Pull the strap tight and tuck in the loose end, the wires too. Everything stays clear of the propellers.',
    specs: [['Battery', '6S LiPo, 1300 mAh'], ['Full', '25.2 V'], ['Ready to fly', 'about 600 g']],
    parts: [[/Battery grip pad/, [0, 0, 80], 0], [/LiPo/, [0, 0, 150], 0.6], [/Battery leads/, [-20, 0, 130], 0.6], [/Balance lead/, [-20, 0, 130], 0.6], [/Battery strap/, [0, 0, 120], 1.7]],
    view: { turn: 128, up: 26, far: 380, at: [-6, 0, 44] },
    tags: [['6S LiPo battery', [22, 17, 66], [14, 40, 30]], ['XT60 plug', [-57, 18, 52], [-44, -8, -34]], ['Charging plug', [-47, -20, 65], [-24, -40, 22]]],
  },
  {
    id: 'fly', title: 'Arm and take off', seconds: 9,
    text: 'Propellers clear, people behind you, radio on first, then the battery. Arm it, raise the throttle slowly, and it lifts.',
    tip: 'The first flight is a hover at knee height. Land, touch each motor, and only then fly on.',
    specs: [['Thrust to weight', 'about 8 to 1'], ['Flight time', '4 to 8 minutes']],
    parts: [],
    view: { turn: 32, up: 14, far: 560, at: [0, 0, 60] },
    tags: [],
  },
]

// when each step begins and ends, in seconds from the start
let clock = 0
export const TIMES = STEPS.map((s) => { const from = clock; clock += s.seconds; return { from, to: clock } })
export const TOTAL = clock
export const FLIGHT = STEPS.length - 1
export const stepAt = (t) => { const i = TIMES.findIndex((x) => t < x.to); return i < 0 ? FLIGHT : i }

// where a part belongs in the plan: { step, start, from }, or null for a part that is not in it
export function planFor(name) {
  for (let step = 0; step < STEPS.length; step += 1) {
    const found = STEPS[step].parts.find(([pattern]) => pattern.test(name))
    if (found) return { step, from: found[1], start: TIMES[step].from + found[2] }
  }
  return null
}

// How far each part moves out when the finished drone is taken apart in the air. The first pattern that fits counts.
const APART = [
  [/Bottom screws/, [0, 0, -34]], [/Landing feet/, [0, 0, -22]], [/Bottom plate/, [0, 0, 0]],
  [/^Motor 2207:(\d)/, [0, 0, 34], 26], [/^Motor leads:(\d)/, [0, 0, 26], 8], [/^Prop/, [0, 0, 74], 26], [/^Nut/, [0, 0, 98], 26],
  [/Stack bolt/, [0, 0, -30]], [/Grommet( \((2|4|6)\))?$/, [0, 0, 14]], [/ER60/, [0, 0, 26]], [/Grommet/, [0, 0, 40]], [/ER-H7/, [0, 0, 52]], [/Video transmitter/, [0, 0, 82]],
  [/Power lead/, [-54, 10, 24]], [/ELRS|Receiver wires/, [-52, 0, 0]], [/Receiver antenna/, [-86, 0, -6]],
  [/side plate 2mm$/, [46, -34, 14]], [/side plate/, [46, 34, 14]], [/FPV Camera/, [72, 0, 20]],
  [/Printed antenna/, [-54, 0, 34]], [/VTX Antenna/, [-84, 0, 58]], [/Standoff/, [0, 0, 82]],
  [/Top plate/, [0, 0, 124]], [/Top screws/, [0, 0, 144]], [/^GPS/, [26, 0, 150]],
  [/grip pad/, [0, 0, 146]], [/LiPo/, [0, 0, 172]], [/Battery/, [0, 0, 172]],
]
export function apartFor(name, home) {
  const found = APART.find(([pattern]) => pattern.test(name))
  if (!found) return [0, 0, 0]
  const [, [x, y, z], out = 0] = found
  const long = Math.hypot(home[0], home[1]) || 1
  return [x + (out * home[0]) / long, y + (out * home[1]) / long, z]
}
// the camera for the open drone, and its names: [name, point on the part, column (- left, + right, mm from the middle), a little higher or lower]
export const APART_VIEW = { turn: 40, up: 9, far: 700, at: [0, 0, 108] }
export const APART_TAGS = [
  ['Battery', [36, -10, 230], -150], ['GPS', [70, 0, 195], -150], ['Top plate', [-30, 24, 161], 150], ['Video transmitter', [15, -10, 112], -165, 22], ['Flight controller', [18, -8, 73], -165, 6],
  ['ESC', [18, -14, 38], -165, 2], ['Video antenna', [-160, 0, 116], 190, 26], ['Propeller', [-120, 120, 104], 205, -4], ['Motor', [-103, 103, 52], 205, -6], ['Camera', [122, -6, 44], -150, -20],
  ['Bottom plate', [-10, 50, 3], 170, -16], ['Capacitor and XT60', [-110, 24, 66], 215, 2],
]
