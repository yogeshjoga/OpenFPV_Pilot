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
    id: 'frame', title: 'Two plates and four arms', seconds: 6.6,
    text: 'Everything starts with the frame. Four arms of 5 mm carbon meet in the middle, and two thin plates clamp them from below and above. It is 240 mm from motor to motor. If an arm breaks, you change that arm only.',
    tip: 'Look along each arm before you begin. A crack or loose layers means a new arm.',
    specs: [['Arms', '5 mm carbon, four pieces'], ['Plates', '3 mm carbon'], ['Motor to motor', '240 mm']],
    parts: [[/Bottom plate/, [0, 0, 120], 0], [/^Frame.*Arm \(1\)/, [-90, -90, 40], 0.9], [/^Frame.*Arm \(2\)/, [90, -90, 40], 1.15], [/^Frame.*Arm \(3\)/, [-90, 90, 40], 1.4], [/^Frame.*Arm \(4\)/, [90, 90, 40], 1.65], [/Arm guard \([12]\)/, [0, -120, 0], 2.7], [/Arm guard \([34]\)/, [0, 120, 0], 2.7], [/Middle plate/, [0, 0, 130], 3.4], [/Middle screws/, [0, 0, 110], 4.3], [/Bottom screws/, [0, 0, -80], 4.3]],
    view: { turn: 38, up: 34, far: 430, at: [0, 0, 6] },
    tags: [['Carbon arm', [52, 52, 5], [-10, 62, 34]], ['Soft guard', [88, -98, 4], [30, -20, 40]], ['Middle plate', [-46, 14, 8], [-46, 40, 44]]],
  },
  {
    id: 'standoffs', title: 'Eight standoffs', seconds: 3.6,
    text: 'Eight aluminium posts stand along the edges of the body. Later they carry the top plate, and the space between the plates is where the electronics live.',
    tip: 'Put a drop of blue threadlocker on metal screws. Vibration undoes them otherwise.',
    specs: [['Post', 'M3 × 25 mm'], ['Screws', 'M3 × 8']],
    parts: [[/Standoff M3x25 \([12]\)/, [0, 0, 130], 0.1], [/Standoff M3x25 \([34]\)/, [0, 0, 130], 0.35], [/Standoff M3x25 \([56]\)/, [0, 0, 130], 0.6], [/Standoff M3x25 \([78]\)/, [0, 0, 130], 0.85]],
    view: { turn: 62, up: 26, far: 370, at: [0, 0, 12] },
    tags: [['Aluminium standoff', [59, 17, 27], [10, 40, 34]]],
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
    tags: [['4-in-1 ESC', [4, 0, 17], [34, 16, 44]], ['Capacitor', [-23, -2, 32], [-6, -34, 34]], ['XT60 plug', [-84, 8, 25], [-26, -30, 26]], ['Motor wires', [6, 20, 16], [16, 40, 50]]],
  },
  {
    id: 'fc', title: 'Flight controller', seconds: 4,
    text: 'The brain sits above the ESC on soft rubber. Its motion sensor measures every tilt thousands of times a second, and the processor tells each motor what to do.',
    tip: 'The arrow on the board points to the nose. The rubber should be snug, not squashed flat.',
    specs: [['Processor', 'STM32H743, 480 MHz'], ['Motion sensor', 'ICM-42688-P'], ['Holes', '30.5 × 30.5 mm']],
    parts: [[/Grommet \((1|3|5|7)\)$/, [0, 0, 90], 0], [/ER-H7/, [0, 0, 130], 0.5]],
    view: { turn: 40, up: 42, far: 215, at: [0, 0, 18] },
    tags: [['Flight controller', [8, 8, 24], [-22, 46, 34]], ['Soft rubber mount', [15, -15, 19], [30, -30, 20]]],
  },
  {
    id: 'vtx', title: 'Video transmitter', seconds: 3.6,
    text: 'It takes the camera picture and sends it to your goggles by radio, on 5.8 GHz. It sits at the back, close to its antenna. It works hard and gets hot, so the metal case has fins and wants moving air.',
    tip: 'Never switch it on without its antenna. The power has nowhere to go and burns the chip.',
    specs: [['Band', '5.8 GHz'], ['Cooling', 'Metal case with fins']],
    parts: [[/Video transmitter/, [0, 0, 130], 0.2]],
    view: { turn: 215, up: 44, far: 215, at: [-34, 0, 14] },
    tags: [['Video transmitter', [-45, -8, 19], [-10, -46, 22]]],
  },
  {
    id: 'receiver', title: 'Receiver', seconds: 4,
    text: 'The drone\'s ear. It hears your radio and passes your stick movements to the flight controller over four thin wires.',
    tip: 'TX on one board goes to RX on the other. One talks, the other listens.',
    specs: [['System', 'ExpressLRS, 2.4 GHz'], ['Wires', '5 V, GND, TX, RX']],
    parts: [[/ELRS/, [120, 0, 60], 0.1], [/Receiver wires/, [0, 0, 70], 1.2]],
    view: { turn: 28, up: 42, far: 190, at: [22, 0, 12] },
    tags: [['Receiver', [32, -7, 10], [34, -30, 24]]],
  },
  {
    id: 'camera', title: 'Camera', seconds: 4.4,
    text: 'Your eyes in the air. It sits between two carbon side plates, tilted up, because the drone leans forward when it flies fast.',
    tip: 'Start with 15 to 20 degrees of tilt. This one is set to 20.',
    specs: [['Size', '19 mm wide'], ['Tilt here', '20°'], ['Screws', 'M2']],
    parts: [[/Camera side plate$/, [30, -110, 0], 0], [/Camera side plate \(1\)/, [30, 110, 0], 0.15], [/FPV camera/, [160, 0, 20], 0.8], [/Camera cable/, [0, 0, 70], 1.7]],
    view: { turn: 24, up: 16, far: 235, at: [30, 0, 20] },
    tags: [['FPV camera', [66, -4, 27], [22, -36, 24]], ['Side plate', [60, 13, 28], [-6, 44, 26]]],
  },
  {
    id: 'antenna', title: 'Antennas', seconds: 4.4,
    text: 'A soft printed holder slides over the rear posts. The video antenna points up and back out of it, and the T-shaped receiver antenna lies across the back. Carbon blocks radio, so both stand clear of the frame.',
    tip: 'Bend each antenna every way it can go. It must never reach a propeller.',
    specs: [['Holder', 'Printed TPU, bends in a crash'], ['Video', '5.8 GHz'], ['Control', '2.4 GHz']],
    parts: [[/Printed antenna holder/, [-70, 0, 90], 0], [/Lollipop antenna/, [-110, 0, 110], 0.9], [/Antenna cable/, [0, 0, 60], 1.5], [/Receiver antenna/, [-120, 0, 0], 1.9]],
    view: { turn: 142, up: 22, far: 300, at: [-46, 0, 24] },
    tags: [['Video antenna', [-104, -20, 44], [-4, 32, 22]], ['Receiver antenna', [-78, 28, 12], [-20, 44, -12]]],
  },
  {
    id: 'top', title: 'Top plate and GPS', seconds: 4.4,
    text: 'The lid. The plates and eight posts make a box that is far stiffer than either plate alone. A small GPS goes at the front with a clear view of the sky.',
    tip: 'Check that no wire is trapped before you tighten, and tighten the screws crosswise.',
    specs: [['Plate', '2.5 mm carbon'], ['Screws', 'M3 × 8']],
    parts: [[/Top plate/, [0, 0, 150], 0], [/Top screws/, [0, 0, 130], 0.9], [/^GPS/, [60, 0, 110], 1.6]],
    view: { turn: 48, up: 36, far: 300, at: [0, 0, 30] },
    tags: [['Top plate', [-14, 20, 35.5], [-10, 46, 30]], ['GPS', [52, 0, 43], [30, -18, 34]]],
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
    specs: [['Battery', '6S LiPo, 1300 mAh'], ['Full', '25.2 V'], ['Ready to fly', 'about 670 g']],
    parts: [[/Battery grip pad/, [0, 0, 80], 0], [/LiPo/, [0, 0, 150], 0.6], [/Battery (leads|plug)/, [-20, 0, 130], 0.6], [/Balance lead/, [-20, 0, 130], 0.6], [/Battery strap/, [0, 0, 120], 1.7]],
    view: { turn: 128, up: 26, far: 380, at: [-6, 0, 44] },
    tags: [['6S LiPo battery', [-12, 18, 70], [4, 40, 30]], ['XT60 plug', [-94, 12, 21], [-34, 10, -22]], ['Charging plug', [-70, 28, 78], [-30, 26, 26]]],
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
  [/Bottom screws/, [0, 0, -34]], [/Bottom plate/, [0, 0, -14]], [/Arm/, [0, 0, 6], 14], [/Middle plate/, [0, 0, 20]], [/Middle screws/, [0, 0, 30]],
  [/^Motor 2207:(\d)/, [0, 0, 34], 26], [/^Motor leads:(\d)/, [0, 0, 26], 8], [/^Prop/, [0, 0, 74], 26], [/^Nut/, [0, 0, 98], 26],
  [/Stack bolt/, [0, 0, 78]], [/Grommet( \((2|4|6)\))?$/, [0, 0, 30]], [/ER60/, [0, 0, 40]], [/Grommet/, [0, 0, 52]], [/ER-H7/, [0, 0, 62]], [/Video transmitter/, [-46, 0, 50]],
  [/Power lead/, [-54, 10, 24]], [/ELRS|Receiver wires/, [44, 0, 34]], [/Receiver antenna/, [-70, 0, -6]],
  [/side plate$/, [46, -34, 14]], [/side plate/, [46, 34, 14]], [/FPV Camera/, [72, 0, 20]],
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
  ['Battery', [36, -10, 232], -150], ['GPS', [78, 0, 193], -150], ['Top plate', [-30, 22, 158], 150], ['Video transmitter', [-91, -8, 69], 205, 48], ['Flight controller', [18, -8, 86], -165, 12],
  ['ESC', [18, -14, 56], -165, 14], ['Video antenna', [-188, -20, 104], 205, 28], ['Propeller', [-120, 120, 104], 205, -6], ['Motor', [-103, 103, 52], 205, -20], ['Camera', [138, -6, 46], -150, -20],
  ['Arm', [-60, 60, 11], 190, -14], ['Capacitor and XT60', [-138, 18, 49], 205, 32], ['Receiver', [76, -6, 44], -165, -8],
]
