import { useMemo, useState } from 'react'
import { ChevronRight, FastForward, RotateCcw } from 'lucide-react'
import CurveChart from '@components/charts/CurveChart'
import { Check } from '@components/lesson/Scene.jsx'
import { HAND, handLoops } from '../byHand.js'
import { LINE } from '../chart.js'
import { MATHS_CHECK, MATHS_REMEMBER } from '../data/mastery.js'
import { Block, Section } from '../shared.jsx'
import styles from './Mastery.module.css'

const MOST = 60
const n1 = (v) => (Math.abs(v) < 0.05 ? '0.0' : v.toFixed(1)).replace('-', '−')
const inside = (v) => (v < -0.05 ? `(${n1(v)})` : n1(v)) // a minus number inside a sum gets brackets

// one turn of the loop at a time, with every sum written out
function ByHand() {
  const [count, setCount] = useState(1)
  const rows = useMemo(() => handLoops(MOST), [])
  const now = rows[count - 1]
  const seen = rows.slice(0, count)
  const { target, kp, ki, kd, dt } = HAND
  const sums = [
    { id: 'error', name: 'Error', how: `${target} − ${inside(now.angle)}`, value: now.error, say: 'target − reading' },
    { id: 'P', name: 'P', how: `${kp} × ${inside(now.error)}`, value: now.p, say: 'Kp × error' },
    { id: 'I', name: 'I', how: `${ki} × (${n1(now.before)} + ${inside(now.error)} × ${dt})`, value: now.i, say: 'Ki × all errors so far' },
    { id: 'D', name: 'D', how: `−${kd} × (${n1(now.angle)} − ${inside(now.last)}) ÷ ${dt}`, value: now.d, say: '−Kd × change per second' },
    { id: 'push', name: 'Push', how: `${n1(now.p)} + ${inside(now.i)} + ${inside(now.d)}`, value: now.push, say: 'P + I + D' },
  ]
  return (
    <div className={styles.hand}>
      <div className={styles.handSums}>
        <p className={styles.reading}>Turn {now.n}. The drone leans <b>{n1(now.angle)}°</b>. You want <b>{target}°</b>.</p>
        <dl>
          {sums.map((s) => (
            <div key={s.id} data-term={s.id}>
              <dt>{s.name}<small>{s.say}</small></dt>
              <dd><span>{s.how}</span><b>= {n1(s.value)}</b></dd>
            </div>
          ))}
        </dl>
        <div className={styles.buttons}>
          <button type="button" onClick={() => setCount((c) => Math.min(MOST, c + 1))} disabled={count === MOST}><ChevronRight size={18} aria-hidden="true" /> Next turn</button>
          <button type="button" data-quiet onClick={() => setCount((c) => Math.min(MOST, c + 10))} disabled={count === MOST}><FastForward size={16} aria-hidden="true" /> Ten turns</button>
          <button type="button" data-quiet onClick={() => setCount(1)}><RotateCcw size={16} aria-hidden="true" /> Start again</button>
        </div>
      </div>
      <figure className={styles.card}>
        <figcaption><b>The drone, turn by turn</b><span>Watch the push change its sign: the brakes come on before the drone is there.</span></figcaption>
        <CurveChart
          className={styles.chart}
          label="The angle and the push, one turn of the loop after the other"
          curves={[
            { xs: [0, 6], ys: [target, target], color: LINE.setpoint, dash: [5, 3], width: 1.6, label: 'you want' },
            { xs: seen.map((r) => r.t), ys: seen.map((r) => r.angle), color: LINE.good, width: 2.6, label: 'angle' },
            { xs: seen.map((r) => r.t), ys: seen.map((r) => r.push), color: LINE.blue, width: 1.8, label: 'push' },
          ]}
          xMax={6}
          yMax={25}
          yMin={-10}
          dot={{ x: now.t, y: now.angle, color: LINE.good }}
          xLabel="time (seconds)"
        />
      </figure>
    </div>
  )
}

const SYMBOLS = [
  ['u(t)', 'The push that goes to the motors now'],
  ['e(t)', 'The error now: target − reading'],
  ['Kp, Ki, Kd', 'Your three gains: the sliders'],
  ['∫ e dt', 'All the errors so far, each times its little bit of time, added up'],
  ['dy / dt', 'How fast the reading is changing. The gyro gives you this for free'],
]

const DETAILS = [
  { id: 'kick', title: 'D looks at the drone, not at your thumb', text: 'School books take D from the error. Then a quick stick move makes the error jump, and D kicks the motors. A flight controller takes D from the gyro. It brakes the drone and ignores the stick.' },
  { id: 'wind', title: 'I must know when to wait', text: 'Hold a drone in your hand with the motors armed, and I keeps adding up, because the error never goes away. That is why it can suddenly speed up. So the memory has a limit, and it waits while the motors already give all they have. Never arm a drone in your hand.' },
  { id: 'air', title: 'A motor cannot push down', text: 'With the throttle at zero there is nothing left to take away from the slow side. Airmode lifts the other side a little, so P, I and D still work upside down and in a dive.' },
  { id: 'time', title: 'The clock must be steady', text: 'I multiplies by the time step and D divides by it. If the steps are uneven, your gains change all the time. Flight controllers lock the loop to the clock of the gyro.' },
]

const LOOPS = [
  { name: 'Your stick', text: '“Lean 20 degrees.”' },
  { name: 'Outer loop: angle', text: 'You are at 5 degrees, so 15 are missing. “Turn at 90 degrees per second.”' },
  { name: 'Inner loop: turning speed', text: 'P, I and D compare 90 with the gyro. “Rear motors 6% up, front motors 6% down.”' },
  { name: 'The motors', text: 'The drone turns. Both loops look again.' },
]

export default function Maths() {
  return (
    <Section id="maths" kicker="Level 2 · The sums" title="Work it out by hand" intro="PID is five small sums, done again and again. If you can multiply and add, you can do what the flight controller does.">
      <Block title="One turn of the loop" intro="This drone is slow on purpose, and its numbers are easy. Press Next turn, and follow each sum before you look at the answer.">
        <ByHand />
      </Block>

      <Block title="The same thing as a formula" intro="You will meet this line in every book. You have just done it by hand.">
        <div className={styles.formula}>
          <p>u(t) = Kp · e(t) + Ki · ∫ e dt − Kd · dy / dt</p>
          <dl>{SYMBOLS.map(([s, text]) => <div key={s}><dt>{s}</dt><dd>{text}</dd></div>)}</dl>
        </div>
        <p className={styles.aside}><b>Another way to write it.</b> Some books and machines use one gain K and two times: Ki = K ÷ Ti and Kd = K × Td. Ti is how long I takes to repeat what P does. Td is how far D looks ahead. It is the same controller, so check which form you have before you copy numbers.</p>
        <p className={styles.aside}><b>Why does Betaflight say P 45 and I 80?</b> Inside, each number is multiplied by a small factor of its own, so that all of them are easy to read. An I of 80 is not “more” than a P of 45, and the numbers do not fit another firmware.</p>
      </Block>

      <Block title="Four details that make it fly" intro="The five sums balance a drone on paper. These four rules make them safe in the air.">
        <ul className={styles.tiles}>{DETAILS.map((d) => <li key={d.id}><b>{d.title}</b><p>{d.text}</p></li>)}</ul>
      </Block>

      <Block title="Two loops, one inside the other" intro="In Angle mode, one controller gives orders to another. In Acro mode, your stick talks to the inner loop directly.">
        <ol className={styles.flow}>{LOOPS.map((l) => <li key={l.name}><b>{l.name}</b><p>{l.text}</p></li>)}</ol>
        <p className={styles.aside}><b>So tune in Acro first.</b> The outer loop can only be as good as the inner one.</p>
      </Block>

      <Check questions={MATHS_CHECK} remember={MATHS_REMEMBER} />
    </Section>
  )
}
