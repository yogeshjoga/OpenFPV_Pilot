import { useState } from 'react'
import { Options, Scene } from '@components/lesson/Scene.jsx'
import { Choices, PlayButton, Slider } from '../../DroneHardware/parts.jsx'
import { useClock } from '../../DroneHardware/labHelpers.js'
import { ESC_SIZES, escAmps, pickEsc } from '@data/partGuide'
import { Shot, Table, Verdict, Wide } from './bits.jsx'
import styles from './Guide.module.css'

const KINDS = [
  { id: 'AIO', label: 'All in one', note: 'whoops', say: 'Four small ESCs and the flight controller on one board. The lightest way. If one ESC burns, the whole board is lost.' },
  { id: '4-in-1', label: '4-in-1', note: '3 to 10-inch', say: 'Four ESCs on one board under the flight controller. Few wires, and it sits safely in the middle of the frame.' },
  { id: 'Single', label: 'Single ESC', note: 'big drones, VTOL', say: 'One ESC for each motor, near the motor, where the air cools it. You can replace just one. More wires to solder.' },
  { id: 'High voltage', label: 'High voltage', note: 'heavy lift', say: 'With a cooling block, for 12S batteries. Double the volts carry the same power with half the amps, so wires stay thin and cool.' },
]

// what a pilot does with the throttle, 0 to 1, over a ten-second loop
const THROTTLE = [[0, 0.18], [1, 0.22], [1.3, 1], [2.1, 1], [2.5, 0.25], [4, 0.3], [4.4, 0.75], [5, 0.7], [5.4, 0.2], [6.6, 0.24], [6.9, 1], [8.1, 1], [8.5, 0.2], [10, 0.18]]
const LOOP = 10
function throttle(t) {
  const i = THROTTLE.findIndex((p) => p[0] >= t)
  if (i <= 0) return THROTTLE[0][1]
  const [a, b] = [THROTTLE[i - 1], THROTTLE[i]]
  return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0])
}

function Load({ amps, rating, t, burnt }) {
  const top = 100
  const y = (v) => 330 - (Math.min(v, top) / top) * 270
  const x = (s) => 70 + (s / LOOP) * 500
  const now = t % LOOP
  const points = Array.from({ length: 101 }, (_, i) => (i / 100) * now)
  const over = throttle(now) * amps > rating
  const line = points.map((s) => `${x(s).toFixed(1)},${y(throttle(s) * amps).toFixed(1)}`).join(' ')
  return (
    <svg viewBox="0 0 600 440" fontSize="21" className={styles.draw} role="img" aria-label={`A motor that pulls up to ${amps} amps on an ESC made for ${rating} amps`}>
      <rect x="70" y={y(top)} width="500" height={y(rating) - y(top)} className={styles.badSoft} />
      {[0, 25, 50, 75, 100].map((v) => <g key={v}><line x1="70" x2="570" y1={y(v)} y2={y(v)} className={styles.rule} opacity="0.4" /><text x="60" y={y(v) + 7} textAnchor="end" className={styles.soft}>{v}</text></g>)}
      {!burnt && <polyline points={line} className={styles.amps} />}
      <line x1="70" x2="570" y1={y(rating)} y2={y(rating)} className={styles.limit} />
      <text x="564" y={y(rating) - 10} textAnchor="end">ESC: {rating} A</text>
      {!burnt && <circle cx={x(now)} cy={y(throttle(now) * amps)} r="9" className={over ? styles.bad : styles.lipoDot} />}
      {burnt && <text x="320" y="240" textAnchor="middle" fontSize="46" className={styles.big}>burnt</text>}
      <text x="70" y="36">Amps in one motor</text>
      <text x="320" y="372" textAnchor="middle" className={styles.soft}>10 seconds of flying, two full punches</text>
      <text x="70" y="418">{burnt ? 'It died the moment you plugged in' : over ? 'Over its limit: it heats up now' : 'Inside its limit'}</text>
      <circle cx="46" cy="411" r="10" className={burnt || over ? styles.bad : styles.good} />
    </svg>
  )
}

function AmpsScene() {
  const [amps, setAmps] = useState(42)
  const [rating, setRating] = useState(35)
  const [cells, setCells] = useState(6)
  const [made, setMade] = useState(6)
  const clock = useClock()
  const burnt = cells > made
  const tone = burnt ? 'bad' : escAmps(rating, amps)
  const best = pickEsc(amps)
  const words = burnt
    ? <><b>Too many volts.</b> A full {cells}S battery has {(cells * 4.2).toFixed(1)} V. This ESC is made for {(made * 4.2).toFixed(1)} V. No careful flying saves it.</>
    : {
      good: <><b>This fits.</b> It has at least 20% in reserve, so it stays cool.</>,
      warn: <><b>Only just.</b> It works on a cool day with short punches. Take {best ? `${best} A` : 'a stronger single ESC'} to have a reserve.</>,
      bad: <><b>Too weak.</b> Every full punch goes over the limit. Take {best ? `${best} A` : 'a stronger single ESC'}.</>,
    }[tone]
  return (
    <Scene
      name="Check the amps and the volts"
      title="Two checks: amps and volts"
      say="Amps: the ESC must carry more than one motor can ever pull. Volts: it must be made for your battery. An ESC that is too strong does no harm, it only weighs more."
      picture={<div className={styles.full}><Load amps={amps} rating={rating} t={clock.t} burnt={burnt} /><PlayButton clock={clock} /></div>}
      moreLabel="Steady and burst amps"
      more={<p>A data sheet gives two numbers. The steady one holds as long as air cools the ESC. The burst one holds for less than ten seconds. Choose by the steady number. The number is for <b>each motor</b>, also on a 4-in-1 board.</p>}
    >
      <div className={styles.controls}>
        <Slider label="Most amps the motor pulls (data sheet)" value={amps} onChange={setAmps} min={3} max={80} format={(v) => `${v} A`} />
        <Choices label="ESC, steady amps for each motor" options={ESC_SIZES.map((a) => ({ id: a, label: `${a} A` }))} value={rating} onChange={setRating} />
        <Choices label="Your battery" options={[4, 6, 12].map((c) => ({ id: c, label: `${c}S` }))} value={cells} onChange={setCells} />
        <Choices label="The ESC is made for" options={[4, 6, 12].map((c) => ({ id: c, label: `up to ${c}S` }))} value={made} onChange={setMade} />
      </div>
      <Verdict tone={tone}>{words}</Verdict>
    </Scene>
  )
}

export default function Escs() {
  const [kind, setKind] = useState('4-in-1')
  return (
    <>
      <Scene name="Four kinds of ESC" title="Which kind of ESC?" say={KINDS.find((k) => k.id === kind).say} picture={<Shot name="cat_escs" alt="An all-in-one board, a 4-in-1 ESC, a single ESC and a high voltage ESC" mark={[kind]} />}>
        <Options label="Kind of ESC" options={KINDS} value={kind} onChange={setKind} />
      </Scene>
      <AmpsScene />
      <Wide name="Before you buy an ESC" title="Before you buy an ESC">
        <Table
          label="What to check on an ESC"
          head={['Check', 'Why', 'Good choice']}
          rows={[
            ['Steady amps', 'Must be above what one motor pulls', '45 to 60 A for 5-inch on 6S'],
            ['Highest volts', 'One cell too many burns it at once', 'Read “3 to 6S” or “up to 12S” on the page'],
            ['Holes', 'The board must fit the frame', '30.5 mm for 5-inch and up, 20 mm for 3 to 4-inch, 25.5 mm for whoops'],
            ['Firmware', 'It should still get updates', 'AM32 or Bluejay. BLHeli_32 is no longer developed'],
            ['Signal', 'The flight controller must speak it too', 'DShot300 or DShot600'],
            ['Capacitor', 'Swallows voltage spikes from the motors', 'Always solder one on the battery pads, on 6S most of all'],
            ['Current sensor', 'Shows the used battery on your screen', 'On most 4-in-1 boards'],
          ]}
        />
      </Wide>
    </>
  )
}
