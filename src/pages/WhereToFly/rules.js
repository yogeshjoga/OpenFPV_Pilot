// India's Drone Rules, 2021 (G.S.R. 589(E), 25 August 2021, with the changes of 2022, 2023 and 2024) as plain data and small sums.
// Read from the Gazette text on 28 December 2026. The numbers in `rule` are the rule numbers in that text.
// The ring from 5 to 8 km comes from the government's description of the airspace map (24 September 2021 and January 2022), not from the rules themselves.

export const CHECKED = '28 December 2026'

export const CLASSES = [
  { id: 'nano', name: 'Nano', max: 250, range: 'up to 250 g', like: 'a tiny whoop' },
  { id: 'micro', name: 'Micro', max: 2000, range: 'over 250 g to 2 kg', like: 'a 5-inch FPV drone' },
  { id: 'small', name: 'Small', max: 25000, range: 'over 2 kg to 25 kg', like: 'a survey or spray drone' },
  { id: 'medium', name: 'Medium', max: 150000, range: 'over 25 kg to 150 kg', like: 'a large farm drone' },
  { id: 'large', name: 'Large', max: Infinity, range: 'over 150 kg', like: 'a cargo drone' },
]
export const classOf = (grams) => CLASSES.find((c) => grams <= c.max)

// distances from the edge of an airport in km, heights above the ground in metres
export const RED_KM = 5
export const YELLOW_KM = 8
export const LOW_KM = 12
export const LOW_TOP = 60
export const GREEN_TOP = 120
export const feet = (m) => Math.round(m / 0.3 / 10) * 10 // the rules pair 60 m with 200 ft and 120 m with 400 ft

export const ZONES = {
  green: { name: 'Green', permission: 'No permission needed', who: 'Nobody. You only look at the map first.' },
  yellow: { name: 'Yellow', permission: 'Permission needed', who: 'The air traffic control authority of that airspace' },
  red: { name: 'Red', permission: 'Closed', who: 'Only the Central Government can open it' },
}

/** The height you may use without asking anybody, by distance from the nearest airport. */
export const freeTop = (km) => (km < YELLOW_KM ? 0 : km < LOW_KM ? LOW_TOP : GREEN_TOP)

/** The colour at one point beside an airport: km from its edge, metres above the ground. Closer than 5 km no number is published: plan it as red. */
export function zoneNear(km, metres) {
  if (km < RED_KM) return 'red'
  return metres <= freeTop(km) && freeTop(km) > 0 ? 'green' : 'yellow'
}

// ---- the practice map: an invented town, 36 x 20 km ----

export const TOWN = {
  width: 36,
  height: 20,
  airport: { x: 8, y: 9, halfWide: 1.6, halfHigh: 0.5 },
  closed: [{ id: 'camp', name: 'Army camp', x: 29.5, y: 4, r: 2 }, { id: 'plant', name: 'Power plant', x: 32, y: 15.5, r: 1.6 }],
  event: { name: 'Big event', x: 23.6, y: 15.8, r: 2.4 },
}
export const PLACES = [
  { id: 'market', label: 'Market', x: 10.4, y: 12.4 },
  { id: 'school', label: 'School field', x: 16, y: 7 },
  { id: 'college', label: 'College ground', x: 19.6, y: 10.4 },
  { id: 'farm', label: 'Farm', x: 26, y: 10 },
  { id: 'stadium', label: 'Stadium', x: 23.6, y: 15.8 },
  { id: 'lake', label: 'Lake', x: 29.3, y: 4.9 },
]

export function kmToAirport({ x, y }, a = TOWN.airport) {
  return Math.hypot(Math.max(0, Math.abs(x - a.x) - a.halfWide), Math.max(0, Math.abs(y - a.y) - a.halfHigh))
}

/** What the map says about one point: { zone (on the ground), top (metres free of permission), km, why }. */
export function readMap(point, event = false) {
  const km = kmToAirport(point)
  const inside = (c) => Math.hypot(point.x - c.x, point.y - c.y) <= c.r
  const closed = TOWN.closed.find(inside)
  if (closed) return { zone: 'red', top: 0, km, why: 'closed', name: closed.name }
  if (event && inside(TOWN.event)) return { zone: 'red', top: 0, km, why: 'event', name: TOWN.event.name }
  if (km < RED_KM) return { zone: 'red', top: 0, km, why: 'airport' }
  if (km < YELLOW_KM) return { zone: 'yellow', top: 0, km, why: 'airport' }
  return { zone: 'green', top: freeTop(km), km, why: km < LOW_KM ? 'low' : 'open' }
}

// ---- which papers a flight needs ----

export const USES = [
  { id: 'fun', label: 'For fun or learning', note: 'you can see the drone all the time' },
  { id: 'college', label: 'College research', note: 'on its own ground, in a green zone' },
  { id: 'work', label: 'Paid work', note: 'filming, spraying, surveys' },
]

/** [{ id, name, need: true | false, why, rule }] for a drone of this weight and this use. */
export function papers(grams, use) {
  const size = classOf(grams).id
  const study = use === 'college'
  const model = use === 'fun' && grams <= 25000 // a "model" aircraft: up to 25 kg, for learning, testing or fun, always in sight
  return [
    { id: 'number', name: 'Drone number (UIN)', rule: study ? '42' : '14', need: !study, why: study ? 'Free for research and testing by a recognised college.' : size === 'nano' ? 'The rules give nano drones no exception.' : 'Every drone is registered before it flies.' },
    { id: 'pilot', name: 'Pilot certificate', rule: study ? '42' : '36', ...pilot(size, use) },
    { id: 'type', name: 'Type certificate', rule: study ? '42' : '13', ...typePaper(size, study, model) },
    { id: 'insurance', name: 'Third-party insurance', rule: '44', need: size !== 'nano', why: size === 'nano' ? 'Nano drones may fly without it.' : 'It pays when your drone hurts somebody or breaks something.' },
  ]
}

function pilot(size, use) {
  if (use === 'college') return { need: false, why: 'Free for research and testing by a recognised college.' }
  if (size === 'nano') return { need: false, why: 'Nano drones never need one.' }
  if (size === 'micro' && use === 'fun') return { need: false, why: 'Up to 2 kg you need none, if it is not for business.' }
  return { need: true, why: size === 'micro' ? 'Business use needs one, even below 2 kg.' : 'Every drone above 2 kg needs one.' }
}

function typePaper(size, study, model) {
  if (study) return { need: false, why: 'Free for research and testing by a recognised college.' }
  if (size === 'nano') return { need: false, why: 'Nano drones never need one.' }
  if (model) return { need: false, why: 'A model aircraft needs none: up to 25 kg, for learning or fun, always in sight.' }
  return { need: true, why: 'The maker gets it for the whole type. Ask for its number before you buy.' }
}

export const rupees = (n) => `₹${n.toLocaleString('en-IN')}`
export const FEES = { type: 100, number: 100, pilot: 100, school: 1000 }
export const MAX_PENALTY = 100000
export const TEMPORARY_HOURS = 96
export const REPORT_HOURS = 48
