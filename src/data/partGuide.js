// The facts and sums behind the Parts Catalog. The sources are listed in SOURCES and shown at the end of the page.
// Everything marked "about" is a planning number: it gets a student to the right shelf, and the data sheet of the real part decides.

export const G_PER_KG = 1000
export const FULL = { lipo: 4.2, lihv: 4.35, liion: 4.2 } // volts of one full cell

// ------------------------------------------------------------------ aircraft
// Every aircraft with the whole shopping list: [what to take, why]
export const AIRCRAFT = [
  {
    id: 'whoop',
    name: '65 mm whoop',
    note: 'first flights, indoors',
    say: 'It weighs about as much as a slice of bread, so it can bump into a wall or a friend without harm. The best first drone.',
    weight: '17 to 23 g without battery',
    parts: {
      Motors: ['0702 or 0802, 23,000 to 30,000 KV', 'One cell gives only 4 V, so the KV must be very high.'],
      Propellers: ['31 mm, 3 or 4 blades, pushed on', 'Tiny blades need many turns, and more blades grip more air inside a duct.'],
      Battery: ['1S LiHV, 250 to 320 mAh', 'LiHV starts at 4.35 V. A single cell needs every tenth of a volt.'],
      ESC: ['Built into the board, 5 to 12 A', 'Four tiny ESCs, the flight controller and the receiver share one board (AIO).'],
      'Flight controller': ['AIO board, 25.5 mm holes', 'One board saves the weight of a stack and its wires.'],
      Frame: ['Plastic with four ducts', 'Plastic bends in a crash and springs back.'],
      Video: ['Analog, or a small digital unit', 'Analog is lightest. Digital looks better and costs flight time.'],
      Radio: ['ELRS 2.4 GHz, on the board', 'You fly in the same room, so a tiny antenna is enough.'],
    },
  },
  {
    id: 'cine',
    name: '3.5-inch cinewhoop',
    note: 'smooth video near people',
    say: 'Ducts around the propellers and an action camera on top. It films weddings, shops and factories, slowly and smoothly.',
    weight: '250 to 400 g without battery',
    parts: {
      Motors: ['2004 to 2106, 1800 to 2650 KV', 'A wide, low motor has the torque to turn blades with much surface.'],
      Propellers: ['90 mm for ducts, 3 blades or more', 'More blades make more lift in a small circle, and a softer sound.'],
      Battery: ['6S LiPo, 1000 to 1300 mAh', '6S gives the same power with less current. Expect 7 to 9 minutes.'],
      ESC: ['45 A for each motor, 6S', 'It carries a heavy camera, so the motors pull hard all the time.'],
      'Flight controller': ['AIO, or a stack with 20 mm holes', 'There is little room between the ducts.'],
      Frame: ['Carbon plates with ducts', 'The ducts guard people and push a little extra air down.'],
      Video: ['Digital, plus an action camera', 'The pilot flies with the first, the customer gets the second.'],
      Radio: ['ELRS 2.4 GHz', 'Walls and people are near: put the antennas where nothing covers them.'],
    },
  },
  {
    id: 'five',
    name: '5-inch freestyle',
    note: 'tricks and racing',
    say: 'The size most pilots fly. Strong enough to pull out of a dive, and spare parts are easy to find.',
    weight: '400 to 500 g without battery',
    parts: {
      Motors: ['2207 or 2306 on 6S: 1700 to 2100 KV', 'On 4S take 2300 to 2700 KV for the same speed.'],
      Propellers: ['5.1 inch, pitch 3.3 to 4.3, 3 blades', 'Three blades grip well in fast turns.'],
      Battery: ['6S LiPo, 1000 to 1300 mAh', 'Only LiPo gives more than 100 A for a punch. Li-ion cannot.'],
      ESC: ['4-in-1, 45 to 60 A, 6S', 'A full punch can pull 40 A and more through every motor.'],
      'Flight controller': ['F7 or H7, 30.5 mm holes', 'The strong, common size for 5-inch frames.'],
      Frame: ['Carbon, arms about 5 mm thick', 'Thick arms bend less and live through crashes.'],
      Video: ['Analog for racing, digital for beauty', 'Racers want the least delay. Freestyle pilots want to see the branches.'],
      Radio: ['ELRS 2.4 GHz', 'Quick and light, and it reaches much farther than you will see.'],
    },
  },
  {
    id: 'seven',
    name: '7-inch long range',
    note: 'far and slow',
    say: 'Big propellers turning slowly use less power. It crosses a valley and comes home, instead of doing tricks.',
    weight: '350 to 725 g without battery',
    parts: {
      Motors: ['2806 to 2809, 980 to 1300 KV on 6S', 'A bigger propeller needs torque, not speed.'],
      Propellers: ['7 to 7.5 inch, 2 or 3 blades', 'Two blades disturb each other least, so they fly farthest.'],
      Battery: ['6S Li-ion, 2500 to 4000 mAh', 'More energy for the same weight. It cannot give a hard punch.'],
      ESC: ['4-in-1, 45 to 55 A, 6S', 'It cruises at a few amps, but wind and climbing need the reserve.'],
      'Flight controller': ['F7 or H7, with free ports for GPS', 'GPS, compass, video and radio each need a port.'],
      Frame: ['Deadcat carbon, arms about 6 mm', 'The front propellers stay out of the picture.'],
      Video: ['The strongest legal link you may use', 'The picture usually ends before the control link does.'],
      Radio: ['ELRS or Crossfire, plus GPS rescue', 'Lower radio bands reach farther behind trees and hills.'],
    },
  },
  {
    id: 'ten',
    name: '10-inch carrier',
    note: 'carries up to about 1 kg',
    say: 'A multirotor for small loads: a sensor, a sprayer test or a parcel. It lifts well, but hangs on its motors the whole way.',
    weight: '800 to 1100 g without battery',
    parts: {
      Motors: ['3110 or 3115, about 900 KV on 6S', 'A 31 mm stator has the torque to swing 10-inch blades.'],
      Propellers: ['10×5, 2 or 3 blades', 'A large circle moves much air slowly. That is the cheapest way to lift.'],
      Battery: ['6S LiPo 5600 or Li-ion 8000 mAh', 'LiPo when you carry weight, Li-ion when you want time.'],
      ESC: ['60 A or more for each motor, 6S', 'With cargo on board the motors have little rest.'],
      'Flight controller': ['H7, or an autopilot', 'Waypoints, a cargo release and a return home are worth more than tricks.'],
      Frame: ['Carbon, arms 6 to 8 mm, landing legs', 'The cargo must not touch the ground.'],
      Video: ['A long-range digital or analog link', 'Also think of a camera that looks down at the cargo.'],
      Radio: ['Long-range control and telemetry', 'You must see the battery and the position the whole time.'],
    },
  },
  {
    id: 'vtol',
    name: 'VTOL, 1 to 2 kg cargo',
    note: 'far, with a load',
    say: 'Four motors lift it straight up. Then a wing carries it, and one motor pushes. A wing needs far less power than hovering.',
    weight: 'about 7 to 8.5 kg at take-off',
    parts: {
      Motors: ['4 lift motors 5008, 340 KV on 6S, and 1 cruise motor', 'Lift motors work for minutes, so they are strong and light. The cruise motor works for an hour, so it is chosen for low use.'],
      Propellers: ['17 to 18 inch for lift, about 13 inch to cruise', 'Large and slow to hover. Smaller with more pitch to go forward.'],
      Battery: ['6S, 16,000 mAh and more', 'LiPo gives the amps for take-off. Li-ion flies longer, if it can still give them.'],
      ESC: ['One 40 A ESC for each lift motor, 60 A for cruise', 'Single ESCs sit near their motor and stay cool.'],
      'Flight controller': ['Autopilot with ArduPilot, PX4 or INAV', 'It must fly as a multirotor and as a plane, and change between them.'],
      Frame: ['Foam or composite, wing about 2 m, carbon booms', 'Stiff booms keep the lift motors upright.'],
      Video: ['Long-range camera link', 'Mostly to look around. The autopilot flies.'],
      Radio: ['Control link, telemetry, GPS, compass, airspeed sensor', 'It leaves your sight, so it must report where it is and how fast the air is.'],
    },
  },
]
export const PART_NAMES = Object.keys(AIRCRAFT[0].parts)

// every size in one table: size, battery, motors, KV, capacity, weight without battery
export const SIZES = [
  ['65 mm whoop, 31 mm props', '1S', '0702, 0802', '23,000 to 30,000', '250 to 320 mAh', '17 to 23 g'],
  ['75 mm whoop, 40 mm props', '1S', '1002, 1102', '20,000 to 23,000', '450 to 550 mAh', '24 to 42 g'],
  ['2-inch cinewhoop', '3S', '1103, 1104', '6000 to 7500', '450 to 650 mAh', '90 to 110 g'],
  ['2.5-inch cinewhoop', '4S', '1404', '4500 to 5000', '650 to 850 mAh', '140 to 180 g'],
  ['3-inch freestyle', '4S', '1404, 1505', '3000 to 4200', '450 to 850 mAh', '140 to 170 g'],
  ['3-inch cinewhoop', '4S', '1404, 1804, 2004', '3000 to 4000', '850 to 1300 mAh', '180 to 250 g'],
  ['3.5-inch cinewhoop', '6S', '2004, 2006, 2106', '1800 to 2500', '1000 to 1300 mAh', '250 to 400 g'],
  ['4-inch long range', '4S', '1404, 1504, 1604', '2500 to 3000', 'Li-ion 2500 to 3500 mAh', '150 to 180 g'],
  ['5-inch freestyle', '4S', '2306, 2207', '2300 to 2700', '1300 to 1500 mAh', '400 to 500 g'],
  ['5-inch freestyle', '6S', '2306, 2207', '1700 to 2100', '1000 to 1300 mAh', '400 to 500 g'],
  ['6-inch', '6S', '2207, 2208, 2308, 2407', '1500 to 1900', '1000 to 1500 mAh', ''],
  ['7-inch long range', '6S', '2806, 2809', '980 to 1300', 'Li-ion 2500 to 4000 mAh', '350 to 500 g'],
  ['8-inch', '6S', '2810, 2814', '900 to 1200', '', ''],
  ['10-inch', '6S', '3110, 3115, 3214', 'about 900', 'LiPo 5600 or Li-ion 8000 mAh', '800 to 1100 g'],
]

// ------------------------------------------------------------------ motors
// The KV for each propeller and battery (number of cells), from the table of sizes above
export const PROP_CLASSES = [
  { id: 'p31', name: '31 mm', kv: { 1: [23000, 30000] }, blades: 4, size: 0.34 },
  { id: 'p3', name: '3 inch', kv: { 4: [3000, 4200] }, blades: 3, size: 0.5 },
  { id: 'p5', name: '5 inch', kv: { 4: [2300, 2700], 6: [1700, 2100] }, blades: 3, size: 0.66 },
  { id: 'p7', name: '7 inch', kv: { 6: [980, 1300] }, blades: 2, size: 0.78 },
  { id: 'p10', name: '10 inch', kv: { 6: [800, 1000] }, blades: 2, size: 0.89 },
  { id: 'p17', name: '17 inch (VTOL lift)', kv: { 6: [300, 400] }, blades: 2, size: 1 },
]
export const cellsFor = (prop) => Object.keys(prop.kv).map(Number)
export const rpmOf = (kv, cells) => kv * cells * FULL.lipo
export const kvVerdict = (prop, kv, cells) => { const [low, high] = prop.kv[cells]; return kv < low ? 'slow' : kv > high ? 'fast' : 'good' }

// the wound iron part inside the motor: its size is the motor's name
export const statorVolume = (diameter, height) => (Math.PI / 4) * diameter ** 2 * height // mm³
export const statorName = (diameter, height) => `${String(diameter).padStart(2, '0')}${String(height).padStart(2, '0')}`
export function statorUse(diameter) {
  if (diameter <= 11) return 'a tiny whoop'
  if (diameter <= 16) return 'a 2 to 4-inch drone'
  if (diameter <= 21) return 'a 3 to 4-inch drone or a cinewhoop'
  if (diameter <= 25) return 'a 5 or 6-inch drone'
  if (diameter <= 30) return 'a 7 or 8-inch drone'
  if (diameter <= 40) return 'a 10-inch carrier'
  return 'the lift motors of a VTOL'
}

// ------------------------------------------------------------------ propellers
// how far the blade would move forward if air were solid, like a screw in wood
export const pitchSpeed = (pitchIn, rpm) => (pitchIn * 0.0254 * rpm * 60) / 1000 // km/h
export function pitchUse(pitch) {
  if (pitch < 3.3) return 'Low pitch: calm, quiet and saves battery. For cruising and filming.'
  if (pitch < 4.4) return 'Middle pitch: grips well and still answers quickly. For freestyle.'
  return 'High pitch: fast, and it pulls many amps. For racing, with a strong motor and ESC.'
}

// ------------------------------------------------------------------ ESC
export const ESC_SIZES = [5, 12, 20, 35, 45, 55, 60, 80]
export const ESC_MARGIN = 1.2 // the ESC's steady rating should stand this far above the motor's highest current
export const pickEsc = (amps) => ESC_SIZES.find((a) => a >= amps * ESC_MARGIN) ?? null
export const escAmps = (rating, amps) => (rating < amps ? 'bad' : rating < amps * ESC_MARGIN ? 'warn' : 'good')

// ------------------------------------------------------------------ battery
// Volts of one resting cell against the energy already used (0 to 1). Typical shapes, for comparing.
export const CHEMISTRY = {
  lipo: { name: 'LiPo', full: 4.2, nominal: 3.7, empty: 3.5, whKg: 150, c: 100, curve: [4.2, 4.08, 3.98, 3.91, 3.85, 3.81, 3.78, 3.75, 3.71, 3.63, 3.3] },
  lihv: { name: 'LiHV', full: 4.35, nominal: 3.8, empty: 3.5, whKg: 160, c: 100, curve: [4.35, 4.22, 4.11, 4.02, 3.94, 3.87, 3.82, 3.78, 3.73, 3.65, 3.3] },
  liion: { name: 'Li-ion', full: 4.2, nominal: 3.6, empty: 3.0, whKg: 210, c: 10, curve: [4.2, 4.06, 3.95, 3.85, 3.76, 3.67, 3.59, 3.5, 3.38, 3.2, 2.7] },
}
export function cellVolts(chemistry, used) {
  const { curve } = CHEMISTRY[chemistry]
  const at = Math.min(Math.max(used, 0), 1) * (curve.length - 1)
  const i = Math.min(Math.floor(at), curve.length - 2)
  return curve[i] + (curve[i + 1] - curve[i]) * (at - i)
}
export function pack({ chemistry, cells, mah, c }) {
  const k = CHEMISTRY[chemistry]
  const wh = (cells * k.nominal * mah) / 1000
  return { amps: (mah / 1000) * c, wh, grams: (wh / k.whKg) * 1000, full: cells * k.full, volts: cells * k.nominal }
}
// what each job asks of its battery, about: [cells, highest amps, the energy it wants in Wh, heaviest pack in g]
export const JOBS = [
  { id: 'cine', name: '3.5-inch cinewhoop', cells: 6, amps: 80, wh: 20, grams: 260 },
  { id: 'five', name: '5-inch freestyle', cells: 6, amps: 120, wh: 20, grams: 260 },
  { id: 'seven', name: '7-inch long range', cells: 6, amps: 35, wh: 50, grams: 620 },
  { id: 'vtol', name: 'VTOL with cargo', cells: 6, amps: 110, wh: 300, grams: 2800 },
]
export function suits(job, p) {
  if (p.amps < job.amps) return { ok: false, why: `it gives ${Math.round(p.amps)} A, this needs about ${job.amps} A` }
  if (p.wh < job.wh) return { ok: false, why: 'too little energy, a very short flight' }
  if (p.grams > job.grams) return { ok: false, why: 'too heavy for it' }
  return { ok: true, why: 'enough amps, enough energy, light enough' }
}

// ------------------------------------------------------------------ frame
// The distance between two opposite motors, about: the propellers beside each other need a gap
export const wheelbase = (propIn) => Math.round((propIn * 25.4 * 1.2 * Math.SQRT2) / 5) * 5

// ------------------------------------------------------------------ VTOL
// The maker's own test of a T-MOTOR MN5008 KV340 on 6S: [throttle %, grams, amps, watts]
export const LIFT_TESTS = {
  17: [[40, 776, 2.88, 68], [45, 986, 3.98, 93], [50, 1224, 5.33, 125], [55, 1455, 6.86, 160], [60, 1697, 8.53, 199], [65, 1936, 10.38, 241], [70, 2176, 12.4, 287], [75, 2440, 14.71, 339], [80, 2701, 17.16, 395], [90, 3277, 23.18, 529], [100, 3556, 26.39, 600]],
  18: [[40, 996, 3.76, 88], [45, 1238, 5.12, 120], [50, 1541, 6.93, 162], [55, 1822, 8.95, 208], [60, 2120, 11.12, 258], [65, 2394, 13.46, 311], [70, 2675, 16.01, 369], [75, 2966, 18.83, 432], [80, 3262, 22.02, 503], [90, 3909, 29.46, 667], [100, 4215, 33.5, 754]],
}
export const LIFT_MOTOR = { grams: 135, amps: 35, watts: 760, esc: 40 }

// one motor at a wanted thrust, read between the rows of the test
export function atThrust(prop, grams) {
  const rows = LIFT_TESTS[prop]
  if (grams <= rows[0][1]) { const f = grams / rows[0][1]; return { throttle: rows[0][0] * f, amps: rows[0][2] * f, watts: rows[0][3] * f } }
  const i = rows.findIndex((r) => r[1] >= grams)
  if (i < 0) return null
  const [a, b] = [rows[i - 1], rows[i]]
  const f = (grams - a[1]) / (b[1] - a[1])
  const mix = (k) => a[k] + (b[k] - a[k]) * f
  return { throttle: mix(0), amps: mix(2), watts: mix(3) }
}

// A wing glides about 10 m forward for each metre it sinks, and motor and propeller together use about half of the power well.
export const GLIDE = 10
export const CRUISE_GOOD = 0.5
export const CRUISE_SPEED = 19 // m/s
export const cruiseWatts = (kg) => (kg * 9.81 * CRUISE_SPEED) / GLIDE / CRUISE_GOOD

export function vtolPlan({ empty, cargo, prop, hoverMin = 3, wh = 355 }) { // kg without cargo, kg, inches, minutes, Wh of the battery
  const kg = empty + cargo
  const most = (LIFT_TESTS[prop].at(-1)[1] * 4) / G_PER_KG
  const ratio = most / kg
  const one = atThrust(prop, (kg * G_PER_KG) / 4)
  const hover = one && one.watts * 4
  const cruise = cruiseWatts(kg)
  const usable = wh * 0.8
  const cruiseMin = hover ? Math.max(0, ((usable - (hover * hoverMin) / 60) / cruise) * 60) : 0
  return { kg, most, ratio, one, hover, cruise, cruiseMin, onlyHoverMin: hover ? (usable / hover) * 60 : 0, km: (cruiseMin * 60 * CRUISE_SPEED) / 1000, verdict: ratio >= 2 ? 'good' : ratio >= 1.7 ? 'warn' : 'bad' }
}

// the flight of a VTOL in one minute-long loop: how much the motors lift, how much the wing carries, how fast it goes
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
export const VTOL_PHASES = [
  { id: 'up', name: 'Take-off', from: 0, say: 'The four lift motors carry the whole weight. This costs the most power.' },
  { id: 'change', name: 'Changing over', from: 5, say: 'The cruise propeller pushes. The faster it flies, the more the wing carries, and the lift motors slow down.' },
  { id: 'cruise', name: 'Cruise', from: 10, say: 'The wing carries everything. The lift motors stand still, and one motor is enough.' },
  { id: 'back', name: 'Slowing down', from: 17, say: 'The cruise motor rests. The lift motors take the weight back before the wing gets too slow.' },
  { id: 'down', name: 'Landing', from: 21, say: 'Straight down, into a yard or onto a roof. No runway.' },
]
export const VTOL_LOOP = 26 // seconds
export function vtolAt(seconds) {
  const t = seconds % VTOL_LOOP
  const speed = smooth(5, 10, t) - smooth(17, 21, t) // part of the cruise speed
  const wing = Math.min(1, speed ** 2) // lift grows with the square of the speed
  const flying = smooth(0.4, 1.2, t) - smooth(25, 25.8, t)
  return { t, speed, wing, lift: flying * (1 - wing), push: t > 5 && t < 17 ? smooth(5, 6, t) - smooth(16.4, 17, t) * 0.999 : 0, height: smooth(1, 5, t) - smooth(21, 25, t), phase: VTOL_PHASES.findLast((p) => t >= p.from).id }
}

export const SOURCES = [
  ['Motor, KV, battery and weight for every drone size', 'https://oscarliang.com/table-prop-motor-lipo-weight/'],
  ['Motors: stator size, KV, mounting holes', 'https://oscarliang.com/motors/'],
  ['Propellers: size, pitch, blades, mounts', 'https://oscarliang.com/propellers/'],
  ['ESC: current, voltage, firmware, protocol', 'https://oscarliang.com/esc/'],
  ['LiHV batteries', 'https://oscarliang.com/lihv-battery/'],
  ['LiPo and Li-ion compared (PX4)', 'https://docs.px4.io/main/en/power_systems/battery_chemistry'],
  ['Molicel P45B, a 21700 Li-ion cell', 'https://www.molicel.com/inr-21700-p45b/'],
  ['T-MOTOR MN5008 KV340, the lift motor test', 'https://www.ligpower.com/product/mn5008-kv340-motor-antigravity-type.html'],
  ['Building a VTOL plane (ArduPilot)', 'https://ardupilot.org/plane/docs/quadplane-building.html'],
  ['Thrust for a VTOL (ArduPilot forum)', 'https://discuss.ardupilot.org/t/recommended-thrust-to-weight-ratio-for-a-hybrid-vtol-uav/80510'],
]
