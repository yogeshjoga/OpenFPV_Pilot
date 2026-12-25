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
const MM = 22 // one millimetre in the drawing

// a cut through the arm and the motor, drawn to scale
function Cut({ arm, length }) {
  const { inside, verdict } = reach(arm, length)
  const base = 300 // underside of the motor
  const top = base - 4 * MM // where the threaded hole ends
  const tip = base - inside * MM
  const head = base + arm * MM
  return (
    <svg viewBox="0 0 700 520" role="img" aria-label={`A ${length} millimetre screw through a ${arm} millimetre arm goes ${inside} millimetres into the motor: ${SAYS[verdict]}`}>
      <rect x="90" y={base} width="380" height={arm * MM} rx="4" className={styles.carbon} />
      <rect x="120" y={top} width="320" height={4 * MM} rx="4" className={styles.metal} />
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx="280" cy={top - 20 - i * 24} rx="112" ry="11" className={styles.copper} />)}
      <rect x="262" y={top - 116} width="36" height="112" rx="5" className={styles.metal} />
      <g className={styles.screw} data-verdict={verdict}>
        <rect x="258" y={head} width="44" height="34" rx="6" />
        <rect x="267" y={tip} width="26" height={head - tip} />
        {Array.from({ length: Math.round((head - tip) / 11) }, (_, i) => <line key={i} x1="263" x2="297" y1={tip + 6 + i * 11} y2={tip + 1 + i * 11} />)}
      </g>
      {verdict === 'long' && <path className={styles.spark} d={`M280 ${tip - 34}l8 20 22-6-13 18 17 14-22 1-4 22-12-19-19 11 7-21-20-10 22-5z`} />}
      <g className={styles.names}>
        <line x1="405" x2="500" y1={top - 56} y2={top - 56} /><text x="510" y={top - 50}>copper windings</text>
        <line x1="440" x2="500" y1={top + 44} y2={top + 44} /><text x="510" y={top + 50}>motor base</text>
        <line x1="470" x2="500" y1={base + (arm * MM) / 2} y2={base + (arm * MM) / 2} /><text x="510" y={base + (arm * MM) / 2 + 6}>carbon arm, {arm} mm</text>
        <text x="280" y={head + 66} textAnchor="middle">{inside} mm goes into the motor</text>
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
