import { useState } from 'react'
import { Options, Scene } from '@components/lesson/Scene.jsx'
import { ART } from '@config/academy'
import { ARMS, LENGTHS, reach } from './screws.js'
import styles from './HowItWorks.module.css'

const SAYS = {
  short: 'Too short. Only a thread or two hold the motor. It shakes loose and flies off.',
  long: 'Too long. The tip touches the copper windings. The motor shorts, and it can burn the ESC with it.',
  good: 'This one fits. It holds firmly and stays clear of the windings.',
}
const MM = 20 // one millimetre in the drawing, up and down. Sideways it is only a sketch

// A cut through the arm and the motor. The heights of the arm, the motor base and the screws are to scale.
const MID = 225 // the shaft
const BASE = 292 // underside of the motor
const HOLE = BASE - 4 * MM // where the threaded holes end, just under the windings
const SCREWS = [MID - 82, MID + 82]

function Half({ side }) { // what is on both sides of the shaft: a coil round its steel tooth, a magnet and the wall of the bell
  const x = (a, b) => (side > 0 ? MID + a : MID - b)
  const wires = [46, 60, 74, 88, 102, 116].flatMap((a) => [[a, 0], [a, 14]])
  return (
    <g>
      <rect x={x(26, 136)} y="104" width="110" height="42" className={styles.tooth} />
      {wires.map(([a, y]) => <circle key={`${a}-${y}`} cx={MID + side * a} cy={80 + y} r="6.6" className={styles.wire} />)}
      {wires.map(([a, y]) => <circle key={`${a}+${y}`} cx={MID + side * a} cy={156 + y} r="6.6" className={styles.wire} />)}
      <rect x={x(142, 154)} y="88" width="12" height="84" className={styles.magnet} />
      <rect x={x(155, 168)} y="52" width="13" height="136" className={styles.bell} />
    </g>
  )
}

function Cut({ arm, length }) {
  const { inside, verdict } = reach(arm, length)
  const tip = BASE - inside * MM
  const head = BASE + arm * MM
  return (
    <svg viewBox="0 0 700 520" role="img" aria-label={`A ${length} millimetre screw through a ${arm} millimetre arm goes ${inside} millimetres into the motor: ${SAYS[verdict]}`}>
      <rect x="20" y={BASE} width="410" height={arm * MM} rx="4" className={styles.carbon} />
      {Array.from({ length: arm }, (_, i) => <line key={i} x1="20" x2="430" y1={BASE + (i + 0.5) * MM} y2={BASE + (i + 0.5) * MM} className={styles.layer} />)}
      <Half side={-1} />
      <Half side={1} />
      <rect x={MID - 168} y="40" width="336" height="16" rx="6" className={styles.bell} />
      <path d={`M${MID - 128} ${BASE}V${HOLE}H${MID - 26}V70H${MID + 26}V${HOLE}H${MID + 128}V${BASE}Z`} className={styles.metal} />
      <rect x={MID - 11} y="8" width="22" height="272" rx="4" className={styles.shaft} />
      {SCREWS.map((x) => (
        <g key={x} className={styles.screw} data-verdict={verdict}>
          <rect x={x - 22} y={head} width="44" height="26" rx="6" />
          <rect x={x - 12} y={tip} width="24" height={head - tip} />
          {Array.from({ length: Math.round((head - tip) / 10) }, (_, i) => <line key={i} x1={x - 12} x2={x + 12} y1={tip + 7 + i * 10} y2={tip + 3 + i * 10} />)}
        </g>
      ))}
      {verdict === 'long' && SCREWS.map((x) => <path key={x} className={styles.spark} d={`M${x} ${tip - 24}l8 16 20-7-10 17 16 12-20 3-2 20-12-15-15 12 4-20-20-6 18-10-9-18 17 8z`} />)}
      <g className={styles.names}>
        <line x1="393" x2="458" y1="66" y2="66" /><text x="466" y="74">spinning bell</text>
        <line x1="350" x2="458" y1="163" y2="163" /><text x="466" y="171">copper windings</text>
        <line x1="353" x2="458" y1="246" y2="246" /><text x="466" y="254">motor base</text>
        <line x1="430" x2="458" y1={BASE + (arm * MM) / 2} y2={BASE + (arm * MM) / 2} /><text x="466" y={BASE + (arm * MM) / 2 + 8}>carbon arm, {arm} mm</text>
        <text x={MID} y={head + 62} textAnchor="middle">{length} − {arm} = {inside} mm into the motor</text>
      </g>
    </svg>
  )
}

export default function Screws() {
  const [arm, setArm] = useState(5)
  const [length, setLength] = useState(10)
  const { verdict } = reach(arm, length)
  return (
    <>
      <Scene
        name="Read a screw size"
        title="M3 × 8: what does that mean?"
        say={<><b>M3</b> is the thickness: 3 mm across the thread. <b>8</b> is the length of the thread in millimetres, without the head.</>}
        picture={<img className={styles.photo} src={ART('sc_1')} alt="Five screws side by side: M2 × 5, M3 × 6, M3 × 8, M3 × 16 and M3 × 30" />}
      >
        <ul className={styles.list}>
          <li><b>M2</b> holds the camera and other small parts.</li>
          <li><b>M3</b> holds nearly everything else: motors, plates and the stack.</li>
          <li><b>M5</b> is the lock nut on top of each propeller.</li>
          <li>Use a hex driver that fits exactly. A driver that is a little too small ruins the head, and then the screw will not come out.</li>
        </ul>
      </Scene>

      <Scene
        name="Pick the right length"
        title="Two millimetres can burn a motor"
        say={<><b>{SAYS[verdict].split('.')[0]}.</b>{SAYS[verdict].slice(SAYS[verdict].indexOf('.') + 1)}</>}
        picture={<Cut arm={arm} length={length} />}
        moreLabel="How do I work it out?"
        more={<p>Screw length minus arm thickness is what goes into the motor. On our motor, 3 to 4 mm is right. Holes differ from motor to motor, so on another one check the maker&apos;s drawing. Then turn the motor by hand after tightening. If it scrapes or feels rough, take the screw out at once.</p>}
      >
        <Options label="Thickness of the arm" value={String(arm)} onChange={(v) => setArm(Number(v))} options={ARMS.map((a) => ({ id: String(a), label: `${a} mm arm` }))} />
        <Options label="Screw" value={String(length)} onChange={(v) => setLength(Number(v))} options={LENGTHS.map((l) => ({ id: String(l), label: `M3 × ${l}` }))} />
      </Scene>

      <Scene
        name="Tighten in a cross"
        title="Tighten in a cross, not in a circle"
        say="Put all four screws in with your fingers. Then tighten 1, 2, 3, 4 across the middle, a little each time, and go round twice."
        picture={<img className={styles.photo} src={ART('sc_2')} alt="A hex driver tightening the last of four numbered screws that hold a motor to a carbon arm" />}
        moreLabel="How tight, and what about thread lock?"
        more={(
          <>
            <p>Tight means the screw stops and you add a small turn with two fingers. Carbon fibre crushes if you use force.</p>
            <p>Thread lock is a drop of glue that stops a screw from shaking loose. Use the blue kind, which can be opened again, and only where metal meets metal, such as motor screws. Keep it away from plastic, because it can make plastic crack.</p>
          </>
        )}
      >
        <p className={styles.life}><b>In real life:</b> A mechanic tightens a car wheel the same way. If you finish one side first, the wheel sits crooked.</p>
      </Scene>
    </>
  )
}
