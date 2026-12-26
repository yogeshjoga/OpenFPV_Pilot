import { useMemo, useState } from 'react'
import CurveChart from '@components/charts/CurveChart'
import { Check, Options, Scene, Toggles } from '@components/lesson/Scene.jsx'
import { Readout, Slider } from '../../DroneHardware/parts.jsx'
import { delayMs, simulateRate, spectrum } from '../rate.js'
import { LINE, speedChart } from '../chart.js'
import { BY_SIZE, DEEP_CHECK, DEEP_REMEMBER, HELPERS, METHOD, SLIDERS } from '../data/mastery.js'
import { Block, Section, WordTable } from '../shared.jsx'
import styles from './Mastery.module.css'

function Graph({ label, chart, xLabel = 'time (seconds)', markers, caption }) {
  return (
    <figure className={styles.graph}>
      <CurveChart className={styles.chart} label={label} {...chart} xLabel={xLabel} markers={markers} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

function Vibration() {
  const [throttle, setThrottle] = useState(0.4)
  const [hz, setHz] = useState(250)
  const [on, setOn] = useState([])
  const rpm = on.includes('rpm')
  const s = useMemo(() => spectrum({ throttle, gyroHz: hz, rpmFilter: rpm }), [throttle, hz, rpm])
  const shake = useMemo(() => simulateRate({ move: 'still', vibration: 12, gyroHz: hz, rpmFilter: rpm, seconds: 0.5 }).shake, [hz, rpm])
  const markers = useMemo(() => [{ x: s.motor, label: 'motors', color: LINE.warn }], [s.motor])
  const chart = useMemo(() => ({ curves: [{ xs: s.hzs, ys: s.raw, color: LINE.bad, width: 2, label: 'what the gyro feels' }, { xs: s.hzs, ys: s.clean, color: LINE.good, width: 2.6, label: 'what PID gets' }], xMax: 600, yMax: 15 }), [s])
  const calm = shake < 0.6
  return (
    <Scene
      name="Vibration and filters"
      title="The gyro feels everything"
      say={rpm ? 'The RPM filter knows how fast each motor turns, and cuts out just that. Move the throttle: the cuts follow.' : 'Your moves are on the left, below about 50 hertz. The tall peaks are the propellers. Move the throttle and see them walk. Then try to remove them with the filter alone.'}
      picture={<Graph label="How strong each frequency is, before and after the filters" chart={chart} markers={markers} xLabel="frequency (hertz)" caption="Drawn from typical numbers for a 5-inch drone." />}
      moreLabel="What does each filter do?"
      more={(
        <>
          <p><b>Low-pass filter.</b> It lets slow things through and holds back quick ones. It is simple and strong, but it makes the signal late.</p>
          <p><b>RPM filter.</b> The speed controllers report how fast each motor turns, and the filter cuts narrow gaps at that speed and its multiples. It needs bidirectional DShot.</p>
          <p><b>Dynamic notch.</b> It looks for any other strong peak, for example an arm that rings, and cuts that.</p>
          <p><b>D-term filter.</b> A second low-pass filter for D alone, because D makes quick things bigger.</p>
        </>
      )}
    >
      <Slider label="Throttle" value={throttle} min={0.1} max={1} step={0.05} onChange={setThrottle} format={(v) => `${Math.round(v * 100)}%`} />
      <Slider label="Low-pass filter: cut above" value={hz} min={30} max={500} step={10} onChange={setHz} format={(v) => `${v} Hz`} />
      <Toggles label="Filters" options={[{ id: 'rpm', label: 'RPM filter' }]} value={on} onToggle={(id) => setOn((list) => (list.includes(id) ? [] : [id]))} />
      <Readout items={[
        { label: 'The filter makes it late by', value: `${delayMs(hz).toFixed(1)} ms`, tone: delayMs(hz) > 2 ? 'warn' : 'good' },
        { label: 'Motors', value: calm ? 'run calmly' : shake < 1.6 ? 'twitch' : 'twitch a lot, get hot', tone: calm ? 'good' : 'warn' },
      ]} />
    </Scene>
  )
}

const FILTERS = [{ id: '300', label: 'Light filter', note: '300 Hz' }, { id: '80', label: 'Medium', note: '80 Hz' }, { id: '30', label: 'Heavy filter', note: '30 Hz' }]

function Late() {
  const [hz, setHz] = useState('300')
  const runs = useMemo(() => FILTERS.map((f, i) => ({ id: f.id, label: f.label, color: [LINE.good, LINE.warn, LINE.bad][i], result: simulateRate({ gains: { p: 200, d: 60 }, gyroHz: Number(f.id), rpmFilter: false, seconds: 0.45 }) })), [])
  const now = runs.find((r) => r.id === hz)
  const chart = useMemo(() => speedChart([now]), [now])
  return (
    <Scene
      name="Why too much filtering hurts"
      title="A late brake is a bad brake"
      say={hz === '300' ? 'A firm tune with a light filter. The drone turns quickly and stops close to the mark.' : hz === '80' ? 'Nothing else has changed. The gyro’s news now arrives 2 milliseconds late, and the bump is a little bigger.' : 'Now the news is more than 5 milliseconds old. D brakes when the drone has already passed the mark, so it swings.'}
      picture={<Graph label="The same tune with a light, a medium and a heavy filter" chart={chart} />}
      moreLabel="The rule behind it"
      more={<p>Every delay in the loop eats into the gain you can use. Motors, propellers and filters all add to it. This is why pilots repair vibration at its source and then filter <b>less</b>: a clean drone can use more P and D, and then it holds better in the wind and in its own prop wash.</p>}
    >
      <Options label="How strong is the filter?" options={FILTERS} value={hz} onChange={setHz} />
      <Readout items={[{ label: 'Goes past by', value: `${now.result.metrics.overshootPct.toFixed(0)}%`, tone: now.result.metrics.overshootPct < 10 ? 'good' : 'warn' }, { label: 'Filter delay', value: `${delayMs(Number(hz)).toFixed(1)} ms` }]} />
    </Scene>
  )
}

function Forward() {
  const [f, setF] = useState(0)
  const run = useMemo(() => simulateRate({ gains: { p: 60, i: 60, f }, seconds: 0.45 }), [f])
  const chart = useMemo(() => speedChart([{ label: 'the drone', color: LINE.good, result: run }]), [run])
  return (
    <Scene
      name="Feedforward"
      title="Feedforward: go before there is an error"
      say={f === 0 ? 'P waits until the drone is already behind. Look at the gap between the two lines. Now raise feedforward.' : f < 130 ? 'It starts to move with your thumb. P and D have not changed.' : 'The lines almost lie on each other. More than this would jump past in the real air.'}
      picture={<Graph label="The turning speed asked for and the turning speed of the drone" chart={chart} />}
      moreLabel="Where does it get its push from?"
      more={<p>Feedforward looks at how quickly your stick moves, and gives the motors a push at once. It never looks at the gyro, so it adds no vibration and cannot make the drone ring. It can only make the start and the end of a move too sharp. In Betaflight it is the <b>Stick Response</b> slider.</p>}
    >
      <Slider label="Feedforward" value={f} min={0} max={200} step={10} onChange={setF} />
      <Readout items={[{ label: 'Behind the stick by', value: `${run.metrics.lateMs.toFixed(0)} ms`, tone: run.metrics.lateMs < 26 ? 'good' : 'warn' }]} />
    </Scene>
  )
}

function Relax() {
  const [mode, setMode] = useState('off')
  const run = useMemo(() => simulateRate({ move: 'flip', relax: mode === 'on', seconds: 1.2 }), [mode])
  const chart = useMemo(() => speedChart([{ label: 'the drone', color: mode === 'on' ? LINE.good : LINE.bad, result: run }]), [run, mode])
  return (
    <Scene
      name="I-term relax"
      title="The bounce at the end of a flip"
      say={mode === 'off' ? 'In a flip the drone is behind the stick for a moment, and I adds all of it up. When you let go, I is still pushing, and the drone rocks back.' : 'While the stick moves quickly, I now waits. There is much less to let go of at the end.'}
      picture={<Graph label="A flip, with and without I-term relax" chart={chart} />}
      moreLabel="Which cutoff should I use?"
      more={<p>The cutoff says how quick a stick move must be before I waits. The Betaflight notes suggest about 10 to 15 for freestyle and 20 to 30 for racing. Heavy, slow drones usually need a lower number. Lower it until the bounce is gone, and no further.</p>}
    >
      <Options label="I-term relax" options={[{ id: 'off', label: 'Off' }, { id: 'on', label: 'On' }]} value={mode} onChange={setMode} />
      <Readout items={[{ label: 'Rocks back at', value: `${run.metrics.bounce.toFixed(0)} °/s`, tone: run.metrics.bounce < 80 ? 'good' : 'warn' }, { label: 'Quiet again after', value: `${run.metrics.quietMs.toFixed(0)} ms` }]} />
    </Scene>
  )
}

function Steps() {
  const [at, setAt] = useState(0)
  const step = METHOD[at]
  return (
    <div className={styles.method}>
      <ol className={styles.methodList}>
        {METHOD.map((m, i) => (
          <li key={m.id}><button type="button" aria-current={i === at ? 'step' : undefined} onClick={() => setAt(i)}><span>{i + 1}</span>{m.title}</button></li>
        ))}
      </ol>
      <article className={styles.methodStep} aria-live="polite">
        <h4>{at + 1}. {step.title}</h4>
        <dl>
          <div><dt>Do this</dt><dd>{step.do}</dd></div>
          <div><dt>Look for this</dt><dd>{step.look}</dd></div>
          <div data-stop><dt>Know when to stop</dt><dd>{step.stop}</dd></div>
        </dl>
        <div className={styles.buttons}>
          <button type="button" data-quiet onClick={() => setAt((a) => a - 1)} disabled={at === 0}>Back</button>
          <button type="button" onClick={() => setAt((a) => a + 1)} disabled={at === METHOD.length - 1}>Next step</button>
        </div>
      </article>
    </div>
  )
}

export default function Deep() {
  return (
    <Section id="deep" kicker="Level 4 · The real world" title="Tune a real drone" intro="In the air there is vibration, delay and wind. First see what each of them does to your numbers. Then follow ten steps on your own drone.">
      <Vibration />
      <Late />
      <Forward />
      <Relax />

      <Block title="Six helpers, and the problem each one solves" intro="They are repairs for one certain problem. If you do not have the problem, leave the default alone.">
        <WordTable head={['Helper', 'The problem', 'What it does']} rows={HELPERS.map((h) => [h.name, h.problem, h.how])} />
      </Block>

      <Block title="Tune your own drone in ten steps" intro="One change at a time. Fly, land, feel the motors, write it down.">
        <Steps />
        <p className={styles.safety}><b>Stay safe.</b> Take the propellers off whenever the battery is in on the bench. Test over an open field, away from people. Make the first flights 10 to 30 seconds short, and then touch each motor carefully, because a bad one can burn you. If you cannot keep a finger on it, do not fly on with these settings.</p>
      </Block>

      <Block title="The sliders, and what they really move" intro="Betaflight gives you sliders so that the numbers stay in balance. Behind each one are the letters you know. Some of them show only in Expert mode.">
        <WordTable head={['Slider', 'It moves', 'Use it when']} rows={SLIDERS.map((s) => [s.name, s.gain, s.when])} />
      </Block>

      <Block title="Every size has its own nature" intro="The method is always the same. Only the place you arrive at is different.">
        <ul className={styles.tiles} data-five>{BY_SIZE.map((s) => <li key={s.size}><b>{s.size}</b><p>{s.nature}</p><p>{s.plan}</p></li>)}</ul>
      </Block>

      <Check questions={DEEP_CHECK} remember={DEEP_REMEMBER} />
    </Section>
  )
}
