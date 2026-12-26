import { useState } from 'react'
import { Options, Scene } from '@components/lesson/Scene.jsx'
import { PlayButton, Slider } from '../../DroneHardware/parts.jsx'
import { useClock } from '../../DroneHardware/labHelpers.js'
import { pitchSpeed, pitchUse } from '@data/partGuide'
import { Propeller, Shot, Table, Verdict, Wide } from './bits.jsx'
import styles from './Guide.module.css'

const INCH = 62 // pixels
const START = 70
const MID = 226

// a propeller seen from the side, screwing itself forward through solid air: one turn moves it by its pitch
function Screw({ pitch, t }) {
  const turns = (t * 0.45) % 1.15
  const done = Math.min(1, turns)
  const go = done * pitch * INCH
  const R = 2.55 * INCH // 5.1 inches across, to the same scale as the pitch
  const wave = (from) => Array.from({ length: 61 }, (_, i) => {
    const part = (i / 60) * done
    return `${(START + part * pitch * INCH).toFixed(1)} ${(MID + R * Math.cos(part * 2 * Math.PI + from)).toFixed(1)}`
  }).join('L')
  const angle = done * 2 * Math.PI
  const tip = R * Math.cos(angle)
  const near = Math.sin(angle)
  const x = START + go
  return (
    <svg viewBox="0 0 600 470" fontSize="21" className={styles.draw} role="img" aria-label={`A propeller with ${pitch} inch pitch would move ${pitch} inches forward in one turn`}>
      <path d={`M${wave(0)}`} className={styles.trail} />
      <path d={`M${wave(Math.PI)}`} className={styles.trail} />
      <path className={styles.blade} d={`M${x - 5} ${MID}Q${x - 6 - 9 * near} ${MID + tip * 0.6} ${x} ${MID + tip}Q${x + 6 + 9 * near} ${MID + tip * 0.6} ${x + 5} ${MID}Q${x + 6 + 9 * near} ${MID - tip * 0.6} ${x} ${MID - tip}Q${x - 6 - 9 * near} ${MID - tip * 0.6} ${x - 5} ${MID}Z`} />
      <rect x={x - 26} y={MID - 13} width="34" height="26" rx="5" className={styles.hub} />
      <line x1={START} x2={START} y1="66" y2="412" className={styles.rule} />
      <line x1={START + pitch * INCH} x2={START + pitch * INCH} y1="66" y2="412" className={styles.rule} />
      <path className={styles.size} d={`M${START} 408H${START + pitch * INCH}M${START} 397v22M${START + pitch * INCH} 397v22`} />
      <text x={START + (pitch * INCH) / 2} y="446" textAnchor="middle" className={styles.sizeName}>{pitch.toFixed(1)} inch in one turn</text>
      <text x="300" y="46" textAnchor="middle" fontSize="46" className={styles.big}>5.1 × {pitch.toFixed(1)} × 3</text>
    </svg>
  )
}

const BLADES = [
  { id: 2, label: '2 blades', note: 'far', say: 'Two blades disturb the air least. They use the least battery for the same push. Take them for long range, carriers and VTOL.' },
  { id: 3, label: '3 blades', note: 'freestyle', say: 'Three blades grip well in turns and feel smooth. They cost a little more battery. The usual choice for freestyle and racing.' },
  { id: 4, label: '4 or more', note: 'ducts', say: 'Many blades squeeze more push out of a small circle, and sound softer. Take them in ducts, where a bigger propeller does not fit.' },
]

export default function Propellers() {
  const [pitch, setPitch] = useState(4.3)
  const [n, setN] = useState(3)
  const screw = useClock()
  const spin = useClock()
  return (
    <>
      <Scene
        name="From 31 mm to 17 inches"
        title="Big and slow lifts best"
        say="All six are drawn to the same scale. A large circle moves much air gently, and that lifts the most for each watt. A small one must rush the air, but it changes speed quickly."
        picture={<Shot name="cat_props" alt="Propellers to scale: 31 millimetres, 3, 5, 7, 10 and 16 inches" />}
        moreLabel="Then why not always take the biggest?"
        more={<p>It must fit the frame, and the motor must be strong enough to turn it. A propeller that is too big for its motor makes the motor hot and the drone slow to answer.</p>}
      />
      <Scene
        name="Read the numbers"
        title="5.1 × 4.3 × 3"
        say="5.1 inches across, 4.3 inches of pitch, 3 blades. Pitch is how far the propeller would screw itself forward in one turn if air were solid."
        picture={<div className={styles.full}><Screw pitch={pitch} t={screw.t} /><PlayButton clock={screw} /></div>}
        moreLabel="How fast can it fly?"
        more={<p>At 25,000 turns per minute this pitch would give {Math.round(pitchSpeed(pitch, 25000))} km/h if air were solid. A real drone stays below that, because the blades slip and the air pushes back.</p>}
      >
        <Slider label="Pitch" value={pitch} onChange={setPitch} min={2.5} max={6} step={0.1} format={(v) => `${v.toFixed(1)} inch`} />
        <Verdict tone={pitch < 4.4 ? 'good' : 'warn'}>{pitchUse(pitch)}</Verdict>
      </Scene>
      <Scene
        name="How many blades?"
        title="Two, three or more blades?"
        say={BLADES.find((b) => b.id === n).say}
        picture={(
          <div className={styles.full}>
            <svg viewBox="0 0 600 420" fontSize="21" className={styles.draw} role="img" aria-label={`A propeller with ${n} blades`}>
              <circle cx="300" cy="210" r="180" className={styles.wash} />
              {n === 4 && <circle cx="300" cy="210" r="190" className={styles.duct} />}
              <Propeller x={300} y={210} r={178} blades={n} turn={(spin.t * 80) % 360} />
            </svg>
            <PlayButton clock={spin} />
          </div>
        )}
      >
        <Options label="Blades" options={BLADES} value={n} onChange={setN} />
      </Scene>
      <Wide name="When to take which propeller" title="When to take which propeller">
        <Table
          label="Which propeller for which flight"
          head={['You want to', 'Pitch', 'Blades', 'How it is held']}
          rows={[
            ['Learn indoors, 31 or 40 mm', 'marked by the maker', '3 or 4', 'Pushed onto a thin shaft'],
            ['Film near people, 3 to 3.5 inch in ducts', 'low to middle', '3 to 6', 'Two small screws, or a nut'],
            ['Freestyle, 5 inch', '3.3 to 4.3', '3', '5 mm shaft and a lock nut'],
            ['Race, 5 inch', '4.4 and more', '3', '5 mm shaft and a lock nut'],
            ['Fly far, 7 inch', '2.5 to 3.7', '2 or 3', '5 mm shaft and a lock nut'],
            ['Lift cargo, 10 inch and more', 'about half the diameter or less', '2', 'Nut, or several screws through the hub'],
          ]}
        />
      </Wide>
    </>
  )
}
