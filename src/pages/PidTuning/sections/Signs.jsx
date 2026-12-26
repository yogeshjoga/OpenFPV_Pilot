import { useMemo, useState } from 'react'
import { Ear, FlaskConical, Wrench } from 'lucide-react'
import CurveChart from '@components/charts/CurveChart'
import { Options } from '@components/lesson/Scene.jsx'
import { DEFAULT_SLIDERS, simulate } from '../sim.js'
import { simulateRate } from '../rate.js'
import { LINE, responseChart, speedChart } from '../chart.js'
import { SIGNS } from '../data/mastery.js'
import { Block, Section } from '../shared.jsx'
import styles from './Mastery.module.css'

const tune = (s) => ({ ...DEFAULT_SLIDERS, ...s })
const pair = (bad, good, names = ['before', 'after']) => [{ label: names[0], color: LINE.bad, result: bad }, { label: names[1], color: LINE.good, result: good }]
const speeds = (bad, good, channel) => speedChart(pair(simulateRate(bad), simulateRate(good)), channel)
const angles = (bad, good) => responseChart(pair(simulate(bad), simulate(good)))

// the graph of each sign: the fault, and the same flight after the repair
const PICTURES = {
  soft: () => ({ ...speeds({ gains: { p: 18 }, seconds: 0.8 }, { gains: { p: 60, i: 70 }, seconds: 0.8 }), what: 'Turning speed after a quick stick move' }),
  ring: () => ({ ...speeds({ gains: { p: 260, d: 0 }, seconds: 0.4 }, { gains: { p: 160, d: 70 }, seconds: 0.4 }), what: 'Turning speed after a quick stick move' }),
  bounce: () => ({ ...speeds({ move: 'flip', relax: false, seconds: 1.2 }, { move: 'flip', gains: { p: 60, i: 60 }, seconds: 1.2 }), what: 'Turning speed in a flip' }),
  swing: () => ({ ...speeds({ gains: { p: 22, i: 200 }, relax: false, seconds: 1.2 }, { gains: { p: 50, i: 70 }, seconds: 1.2 }), what: 'Turning speed after a quick stick move' }),
  wash: () => ({ ...angles({ test: 'propwash', sliders: tune({ d: 12 }) }, { test: 'propwash' }), what: 'Lean angle in stirred-up air' }),
  drift: () => ({ ...angles({ test: 'push', sliders: tune({ i: 0 }) }, { test: 'push', sliders: tune({ i: 120 }) }), what: 'Lean angle in a steady wind' }),
  late: () => ({ ...speeds({ gains: { p: 60, i: 60 }, seconds: 0.4 }, { gains: { p: 60, i: 60, f: 150 }, seconds: 0.4 }), what: 'Turning speed after a quick stick move' }),
  dip: () => ({ ...speeds({ move: 'still', gains: { i: 30 }, windTorque: -0.12, seconds: 1.1 }, { move: 'still', gains: { p: 55, i: 130 }, windTorque: -0.12, seconds: 1.1 }), what: 'Turning speed when the throttle is punched' }),
  hot: () => ({ ...speeds({ move: 'still', vibration: 14, rpmFilter: false, seconds: 0.4 }, { move: 'still', vibration: 14, seconds: 0.4 }, 'u'), what: 'The command that goes to the motors, in a calm hover' }),
  top: () => ({ ...angles({ sliders: { p: 80, i: 60, d: 32 }, base: 0.9, lagS: 0.035 }, { sliders: { p: 36, i: 50, d: 32 }, base: 0.9, lagS: 0.035 }), what: 'Lean angle at 90% throttle' }),
}

function Finder() {
  const [picked, setPicked] = useState(SIGNS[0].id)
  const sign = SIGNS.find((s) => s.id === picked)
  const picture = useMemo(() => PICTURES[picked]?.(), [picked])
  return (
    <div className={styles.finder}>
      <div className={styles.signs} role="group" aria-label="What do you notice?">
        {SIGNS.map((s) => <button key={s.id} type="button" aria-pressed={s.id === picked} onClick={() => setPicked(s.id)}>{s.name}</button>)}
      </div>
      <article className={styles.sign} aria-live="polite">
        <h4>{sign.name}</h4>
        <p className={styles.hear}><Ear size={18} aria-hidden="true" /> {sign.hear}</p>
        {picture && (
          <figure className={styles.graph}>
            <CurveChart className={styles.chart} label={`${sign.name}: before and after the repair`} curves={picture.curves} xMax={picture.xMax} yMax={picture.yMax} yMin={picture.yMin} xLabel="time (seconds)" />
            <figcaption>{picture.what}. Red is the fault, green is the same flight after the repair.</figcaption>
          </figure>
        )}
        <dl>
          <div><dt>Why</dt><dd>{sign.cause}</dd></div>
          <div data-fix><dt><Wrench size={16} aria-hidden="true" /> First repair</dt><dd>{sign.fix}</dd></div>
          <div><dt><FlaskConical size={16} aria-hidden="true" /> It worked when</dt><dd>{sign.proof}</dd></div>
        </dl>
      </article>
    </div>
  )
}

const TRACES = [
  { name: 'Setpoint', text: 'What your stick asked for, in degrees per second. The dashed line on this page.' },
  { name: 'Gyro', text: 'What the drone did. The closer to the setpoint, the better.' },
  { name: 'P, I, D and F', text: 'What each term said at that moment. Look here for the one that is shouting.' },
  { name: 'Motors 1 to 4', text: 'What was sent to the motors. Fuzz here is heat. A flat line at the top means a motor gave all it had.' },
]

const ANSWERS = [
  { id: 'soft', label: 'Too little P' },
  { id: 'ring', label: 'Too much P, too little D' },
  { id: 'bounce', label: 'I winds up in the flip' },
  { id: 'late', label: 'No feedforward' },
  { id: 'hot', label: 'Vibration' },
  { id: 'good', label: 'Nothing, it is a good tune' },
]

const CASES = [
  { answer: 'ring', run: { gains: { p: 260, d: 0 }, seconds: 0.45 }, clue: 'Count the bumps after the move.', why: 'It shoots past the mark and comes back several times, quickly. Raise D or lower P.' },
  { answer: 'hot', run: { gains: { p: 60, i: 60, f: 120 }, vibration: 16, rpmFilter: false, seconds: 0.45 }, clue: 'Look at the flat part, before the stick moves.', why: 'The line follows well, but it is fuzzy even when nothing happens. Look at the motor command: that is heat. Check the propellers and the RPM filter.' },
  { answer: 'soft', run: { gains: { p: 18 }, seconds: 0.8 }, clue: 'Look at the slope and at the size of the hump.', why: 'It climbs slowly, then slides far past the mark, because I is doing the work of P. Raise P.' },
  { answer: 'good', run: { gains: { p: 90, i: 60, d: 50, f: 140 }, seconds: 0.45 }, clue: 'Is there anything you would want to be different?', why: 'Close to the stick, one tiny bump, and a quiet motor command. Leave it alone!' },
  { answer: 'bounce', run: { move: 'flip', relax: false, seconds: 1.2 }, clue: 'Look at what happens after the stick is back in the middle.', why: 'The flip ends, and the drone turns the other way for a moment. That is wind-up. Turn on I-term relax, or lower its cutoff.' },
  { answer: 'late', run: { gains: { p: 60, i: 60 }, seconds: 0.45 }, clue: 'The shape is good. What about the time?', why: 'A clean curve that starts too late. P and D are fine. Raise feedforward.' },
]

function Detective() {
  const [at, setAt] = useState(0)
  const [picked, setPicked] = useState({})
  const now = CASES[at]
  const result = useMemo(() => simulateRate(now.run), [now])
  const gyro = useMemo(() => speedChart([{ label: 'gyro', color: LINE.blue, result }], 'raw'), [result])
  const motor = useMemo(() => { const c = speedChart([{ label: 'motor command', color: LINE.warn, result }], 'u'); return { ...c, yMin: Math.min(c.yMin, -0.1), yMax: Math.max(c.yMax, 0.1) } }, [result])
  const mine = picked[at]
  const right = mine === now.answer
  const solved = CASES.filter((c, i) => picked[i] === c.answer).length
  return (
    <div className={styles.detective}>
      <div className={styles.log}>
        <p className={styles.caseNo}>Log {at + 1} of {CASES.length}<span>{solved} solved</span></p>
        <CurveChart className={styles.chart} label={`Flight log ${at + 1}: the turning speed asked for and measured`} curves={gyro.curves} xMax={gyro.xMax} yMax={gyro.yMax} yMin={gyro.yMin} />
        <CurveChart className={styles.chartShort} label={`Flight log ${at + 1}: the motor command`} curves={motor.curves} xMax={motor.xMax} yMax={motor.yMax} yMin={motor.yMin} xLabel="time (seconds)" />
      </div>
      <div className={styles.verdict}>
        <h4>What is wrong with this drone?</h4>
        <Options label="The fault" options={ANSWERS} value={mine} answer={now.answer} onChange={(id) => setPicked((p) => ({ ...p, [at]: id }))} />
        <p aria-live="polite">{mine ? right ? <><b>Yes.</b> {now.why}</> : <><b>Not this one.</b> {now.clue}</> : 'Look at both lines, and then decide.'}</p>
        <div className={styles.buttons}>
          <button type="button" data-quiet onClick={() => setAt((a) => a - 1)} disabled={at === 0}>Last log</button>
          <button type="button" onClick={() => setAt((a) => a + 1)} disabled={at === CASES.length - 1}>Next log</button>
        </div>
      </div>
    </div>
  )
}

export default function Signs() {
  return (
    <Section id="signs" kicker="Level 5 · The detective" title="Read the signs" intro="A drone tells you what is wrong. You can feel it in the sticks, hear it in the motors, and see it in the flight log.">
      <Block title="What do you notice?" intro="Pick what your drone does. You get the cause, the first repair, and how to be sure that it worked.">
        <Finder />
      </Block>
      <Block title="The flight log: Blackbox" intro="Betaflight can write down everything the drone felt and did. Set it up in the Blackbox tab, fly for a minute with a few quick rolls and one punch of the throttle, and open the file in the Blackbox Explorer.">
        <dl className={styles.traces}>{TRACES.map((t) => <div key={t.name}><dt>{t.name}</dt><dd>{t.text}</dd></div>)}</dl>
        <p className={styles.aside}><b>Go one step further.</b> Free programs such as PIDtoolbox or PID-Analyzer read a whole flight and draw one average answer of the drone to your stick (the step response), and all its vibration as a picture. Then you compare two flights with your eyes and not with your memory.</p>
      </Block>
      <Block title="Six logs, six drones" intro="These logs come from our simulation. Name the fault in each one. One of the drones is healthy.">
        <Detective />
      </Block>
    </Section>
  )
}
