import { useState } from 'react'
import { Options, Scene } from '@components/lesson/Scene.jsx'
import { Choices, PlayButton, Slider } from '../../DroneHardware/parts.jsx'
import { useClock } from '../../DroneHardware/labHelpers.js'
import { PROP_CLASSES, cellsFor, kvVerdict, rpmOf, statorName, statorUse, statorVolume } from '@data/partGuide'
import { Propeller, Shot, Table, Verdict, Wide } from './bits.jsx'
import styles from './Guide.module.css'

const BEST = statorVolume(22, 7) // the 5-inch motor, to compare with
const SHAPES = [
  { id: '802', label: '0802', d: 8, h: 2 },
  { id: '1404', label: '1404', d: 14, h: 4 },
  { id: '2207', label: '2207', d: 22, h: 7 },
  { id: '2306', label: '2306', d: 23, h: 6 },
  { id: '3110', label: '3110', d: 31, h: 10 },
  { id: '5008', label: '5008', d: 50, h: 8 },
]

function Stator({ d, h }) {
  const [mid, floor, k] = [300, 262, 8.4] // pixels for a millimetre: every size is drawn to the same scale
  const [w, tall] = [d * k, h * k]
  const teeth = d < 12 ? 5 : 7
  const tilt = 0.2 // how round the top looks
  const bell = w / 2 + 13
  return (
    <svg viewBox="0 0 600 400" fontSize="21" className={styles.draw} role="img" aria-label={`The iron core of a ${statorName(d, h)} motor: ${d} millimetres wide and ${h} millimetres tall`}>
      <path className={styles.bell} d={`M${mid - bell} ${floor + 16}V${floor - tall - 20}a${bell} ${bell * tilt} 0 0 1 ${bell * 2} 0V${floor + 16}a${bell} ${bell * tilt} 0 0 1 ${-bell * 2} 0Z`} />
      <path className={styles.steel} d={`M${mid - w / 2} ${floor}V${floor - tall}H${mid + w / 2}V${floor}a${w / 2} ${(w / 2) * tilt} 0 0 1 ${-w} 0Z`} />
      {Array.from({ length: teeth }, (_, i) => {
        const at = -1 + ((i + 0.5) * 2) / teeth
        const x = mid + Math.sin((at * Math.PI) / 2) * (w / 2) * 0.93
        const wide = Math.max(3, (w / teeth) * 0.6 * Math.cos((at * Math.PI) / 2) + 2)
        const drop = Math.sqrt(1 - at * at) * (w / 2) * tilt * 0.9
        return <rect key={i} x={x - wide / 2} y={floor - tall + drop} width={wide} height={tall} rx="2" className={styles.copper} />
      })}
      <ellipse cx={mid} cy={floor - tall} rx={w / 2} ry={(w / 2) * tilt} className={styles.steel} />
      <ellipse cx={mid} cy={floor - tall} rx={w * 0.17} ry={w * 0.17 * tilt} className={styles.hub} />
      <path className={styles.size} d={`M${mid - w / 2} 338H${mid + w / 2}M${mid - w / 2} 328v20M${mid + w / 2} 328v20`} />
      <text x={mid} y="376" textAnchor="middle" className={styles.sizeName}>{d} mm wide</text>
      <path className={styles.size} d={`M${mid - bell - 18} ${floor - tall}V${floor}M${mid - bell - 28} ${floor - tall}h20M${mid - bell - 28} ${floor}h20`} />
      <text x={Math.max(100, mid - bell - 6)} y={floor - tall - 34} textAnchor="end" className={styles.sizeName}>{h} mm tall</text>
      <text x="300" y="56" textAnchor="middle" fontSize="46" className={styles.big}>{statorName(d, h)}</text>
    </svg>
  )
}

function StatorScene() {
  const [d, setD] = useState(22)
  const [h, setH] = useState(7)
  const force = statorVolume(d, h) / BEST
  const preset = SHAPES.find((s) => s.d === d && s.h === h)?.id
  return (
    <Scene
      name="Read the motor's name"
      title={`${statorName(d, h)} means ${d} mm wide and ${h} mm tall`}
      say="Inside the bell sits an iron core with copper wire, the stator. Its width and height are the name of the motor. More iron and copper means more turning force."
      picture={<Stator d={d} h={h} />}
      moreLabel="Wide or tall?"
      more={<p>A wide, low stator (2306) has more force from standing and sheds heat well. A tall, narrow one (2207) stays strong at high speed. With the same amount of iron the difference is small: choose the size for your propeller first.</p>}
    >
      <div className={styles.controls}>
        <Choices label="Real sizes" options={SHAPES} value={preset} onChange={(id) => { const s = SHAPES.find((x) => x.id === id); setD(s.d); setH(s.h) }} />
        <Slider label="Width of the iron" value={d} onChange={setD} min={7} max={50} format={(v) => `${v} mm`} />
        <Slider label="Height of the iron" value={h} onChange={setH} min={2} max={15} format={(v) => `${v} mm`} />
      </div>
      <Verdict>{preset === '2207' ? 'This is our 5-inch motor, to compare the others with. ' : `A ${statorName(d, h)} has ${force >= 0.95 && force <= 1.05 ? 'about as much iron as' : force > 1 ? `${force.toFixed(1)} times the iron of` : `${Math.max(1, Math.round(force * 100))}% of the iron of`} a 2207. `}It suits <b>{statorUse(d)}</b>.</Verdict>
    </Scene>
  )
}

const KV_LOW = 200
const KV_HIGH = 32000
const toKv = (v) => { const kv = KV_LOW * (KV_HIGH / KV_LOW) ** (v / 1000); const step = kv > 5000 ? 500 : kv > 1000 ? 50 : 10; return Math.round(kv / step) * step }
const fromKv = (kv) => Math.round((Math.log(kv / KV_LOW) / Math.log(KV_HIGH / KV_LOW)) * 1000)
const WORDS = {
  slow: 'Too slow. The propeller hardly pushes, and the drone feels heavy and lazy. Take more KV or more cells.',
  good: 'This fits. The propeller turns at the speed it was made for.',
  fast: 'Too fast. The motor pulls far more amps than it was made for, gets hot and can burn, together with the ESC.',
}

function Speed({ prop, cells, rpm, verdict, turn }) {
  const [low, high] = prop.kv[cells].map((kv) => rpmOf(kv, cells))
  const top = high * 1.6
  const x = (v) => 40 + Math.min(1, v / top) * 520
  const tone = { slow: 'warn', good: 'good', fast: 'bad' }[verdict]
  return (
    <svg viewBox="0 0 600 440" fontSize="21" className={styles.draw} role="img" aria-label={`A ${prop.name} propeller at ${rpm} turns per minute: ${WORDS[verdict]}`}>
      <circle cx="300" cy="180" r={165 * prop.size} className={styles.wash} />
      <Propeller x={300} y={180} r={165 * prop.size} blades={prop.blades} turn={turn} />
      <rect x="40" y="372" width="520" height="20" rx="10" className={styles.paper} />
      <rect x={x(low)} y="372" width={x(high) - x(low)} height="20" className={styles.goodSoft} />
      <rect x={x(high)} y="372" width={560 - x(high)} height="20" rx="10" className={styles.badSoft} />
      <path d={`M${x(rpm)} 370l-11 -18h22Z`} className={styles[tone]} />
      <rect x={x(rpm) - 2.5} y="368" width="5" height="28" className={styles[tone]} />
      <text x={(x(low) + x(high)) / 2} y="422" textAnchor="middle" className={styles.soft}>right speed</text>
    </svg>
  )
}

function KvScene() {
  const [id, setId] = useState('p5')
  const [cells, setCells] = useState(6)
  const [slide, setSlide] = useState(fromKv(1900))
  const clock = useClock()
  const prop = PROP_CLASSES.find((p) => p.id === id)
  const kv = toKv(slide)
  const rpm = rpmOf(kv, cells)
  const verdict = kvVerdict(prop, kv, cells)
  const [low, high] = prop.kv[cells]
  const choose = (next) => {
    const p = PROP_CLASSES.find((x) => x.id === next)
    const c = p.kv[cells] ? cells : cellsFor(p).at(-1)
    const [a, b] = p.kv[c]
    setId(next); setCells(c); setSlide(fromKv((a + b) / 2))
  }
  return (
    <Scene
      name="Choose the KV"
      title="KV: turns per minute for each volt"
      say="KV × battery volts = how fast the motor wants to turn. A big propeller must turn slowly, so it needs a low KV. A tiny one needs a very high KV."
      picture={<div className={styles.full}><Speed prop={prop} cells={cells} rpm={rpm} verdict={verdict} turn={(clock.t * 90 * (rpm / rpmOf(high, cells))) % 360} /><PlayButton clock={clock} /></div>}
      moreLabel="The sum"
      more={<p>{kv.toLocaleString('en')} KV × {(cells * 4.2).toFixed(1)} V (a full {cells}S battery) = {Math.round(rpm).toLocaleString('en')} turns per minute, without a propeller. In the air it is less, because the blades brake the motor. High KV is not “stronger”: it only turns faster and needs more amps for the same force.</p>}
    >
      <div className={styles.controls}>
        <Choices label="Propeller" options={PROP_CLASSES.map((p) => ({ id: p.id, label: p.name }))} value={id} onChange={choose} />
        {cellsFor(prop).length > 1 && <Choices label="Battery" options={cellsFor(prop).map((c) => ({ id: c, label: `${c}S` }))} value={cells} onChange={setCells} />}
        <Slider label="Motor" value={slide} onChange={setSlide} min={0} max={1000} format={() => `${kv.toLocaleString('en')} KV`} />
      </div>
      <Verdict tone={{ slow: 'warn', good: 'good', fast: 'bad' }[verdict]}><b>{Math.round(rpm / 1000).toLocaleString('en')},000 turns per minute.</b> {WORDS[verdict]} For {prop.name} on {cells}S look for about {low.toLocaleString('en')} to {high.toLocaleString('en')} KV.</Verdict>
    </Scene>
  )
}

const LINE = [
  { id: '0802', label: 'Tiny whoop', say: '0802: lighter than a coin. It turns more than 100,000 times a minute on a single cell.' },
  { id: '1404', label: '3-inch', say: '1404: light and quick, for drones that stay under 250 g.' },
  { id: '2207', label: '5-inch', say: '2207: strong and still quick to change speed. The usual choice for freestyle.' },
  { id: '2809', label: '7-inch', say: '2809: more iron, less KV. It swings a long blade and stays cool for half an hour.' },
  { id: '3110', label: '10-inch carrier', say: '3110: force for big blades and a load of about 1 kg.' },
  { id: '5008', label: 'VTOL lift', say: '5008: 50 mm wide and flat like a pancake. One of them can hold more than 3.5 kg at full power.' },
]

export default function Motors() {
  const [at, setAt] = useState('2207')
  const now = LINE.find((l) => l.id === at)
  return (
    <>
      <Scene name="Six motors side by side" title="From a whoop to a VTOL" say={now.say} picture={<Shot name="cat_motors" alt="Six motors side by side, from a tiny 0802 to a wide 5008" mark={[at]} />}>
        <Options label="Which motor for which drone?" options={LINE.map((l) => ({ id: l.id, label: l.label }))} value={at} onChange={setAt} />
      </Scene>
      <StatorScene />
      <KvScene />
      <Wide name="When to take which motor" title="When to take which motor" say="Check these six things in the data sheet before you pay.">
        <Table
          label="What to check on a motor"
          head={['Check', 'What it means', 'Take this']}
          rows={[
            ['Stator size', 'How much turning force', '22 to 23 mm for 5-inch, 28 mm for 7-inch, 31 mm for 10-inch'],
            ['KV', 'How fast it turns on your battery', '5-inch: 1700 to 2100 on 6S, 2300 to 2700 on 4S'],
            ['Highest amps', 'What the ESC must survive', 'An ESC with at least 20% more'],
            ['Thrust', 'All motors together against the whole weight', 'At least 2 times the weight. Filming 4 times, freestyle 6 times, racing 10 times and more'],
            ['Screw holes', 'Must match the arm', '16 mm for 5-inch, 19 mm for 7-inch, 12 or 9 mm for small ones'],
            ['Shaft', 'Must match the propeller', '5 mm with a nut for 5-inch and up, small screws or push-on below'],
          ]}
        />
      </Wide>
    </>
  )
}
