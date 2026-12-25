import { useRef, useState } from 'react'
import { Missions, Options } from '@components/lesson/Scene.jsx'
import { Slider } from '../DroneHardware/parts.jsx'
import { useFrame } from '../FpvPiloting/useFrame.js'
import { COLD, LIMIT, MELTS, PADS, VERDICTS, heat, judge } from './solder.js'
import styles from './Workbench.module.css'

const SPEED = 0.5 // half as fast as life, so there is time to look
const BASE = 380 // the top of the pad in the drawing
const Y = (t) => 470 - (t / 450) * 380 // the thermometer

function Joint({ s, verdict, kind }) {
  const cx = 420
  const wide = (kind === 'big' ? 96 : 74) + 34 * Math.min(s.solder, 2)
  const tall = 20 + 62 * Math.min(s.solder, 1.2)
  const fat = s.solder > 1.4 ? 46 : 0
  return (
    <g>
      {s.solder > 0.03 && <path className={styles.solder} data-burnt={verdict === 'burnt' || undefined} d={`M${cx - wide} ${BASE}Q${cx - 34 - fat} ${BASE - 8 - fat} ${cx - 20 - fat / 2} ${BASE - tall}Q${cx} ${BASE - tall - 14 - fat} ${cx + 20 + fat / 2} ${BASE - tall}Q${cx + 34 + fat} ${BASE - 8 - fat} ${cx + wide} ${BASE}z`} />}
      {s.balls > 0.05 && <circle className={styles.solder} data-dull cx={cx - 30} cy={BASE - 34 - 12 * s.balls} r={12 + 20 * s.balls} />}
    </g>
  )
}

export default function SolderLab() {
  const [kind, setKind] = useState('small')
  const [tip, setTip] = useState(350)
  const [iron, setIron] = useState(false)
  const [feed, setFeed] = useState(false)
  const [s, setS] = useState(COLD)
  const [won, setWon] = useState({})
  const now = useRef(COLD)

  useFrame((dt) => {
    if (!iron && !feed && now.current.pad < 26) return
    now.current = heat(now.current, { iron, feed, tip, kind }, dt * SPEED)
    setS(now.current)
  })
  const clear = (next = kind) => { now.current = COLD; setS(COLD); setIron(false); setFeed(false); setKind(next); if (next !== kind) setTip(next === 'big' ? 400 : 350) }
  const lift = () => {
    if (iron) {
      setFeed(false)
      const v = judge(now.current, kind)
      if (v) setWon((w) => ({ ...w, [`${kind}-${v}`]: true }))
    }
    setIron(!iron)
  }
  const verdict = !iron && !feed ? judge(s, kind) : null
  const ready = s.pad > MELTS + 8
  const [title, text] = verdict ? VERDICTS[verdict]
    : !iron ? ['Start with the iron', 'Put the hot tip where the pad and the wire meet, so it warms both.']
      : !ready ? ['Wait', 'The pad is still too cold. Solder would only stick to the iron.']
        : s.heat > LIMIT(kind) * 0.8 ? ['Hurry', 'The pad is getting too hot. Take the iron away.']
          : s.solder > 1 ? ['Enough', 'Take the solder away, then the iron.']
            : ['Now', 'The pad is hot enough. Feed the solder into the pad, not onto the iron.']

  return (
    <article className={styles.lab} data-lesson="Make a joint">
      <h3>Make a joint</h3>
      <p className={styles.say}>Two wires held together by solder must carry up to 40 amps on a racing drone. Try it here at half speed: iron on, wait, feed solder, solder away, iron away.</p>
      <div className={styles.solderBench}>
        <svg viewBox="0 0 860 560" className={styles.drawing} role="img" aria-label={`The pad is at ${Math.round(s.pad)} degrees. ${title}.`}>
          <rect x="60" y={BASE + 16} width="700" height="74" rx="8" className={styles.board} />
          <rect x={kind === 'big' ? 290 : 320} y={BASE} width={kind === 'big' ? 260 : 200} height={kind === 'big' ? 46 : 17} rx="4" className={styles.pad} style={{ '--glow': Math.min(1, Math.max(0, (s.pad - 80) / 260)) }} />
          <g>
            <path d={`M420 ${BASE - 26}V60`} className={styles.minusWire} data-fat={kind === 'big' || undefined} />
            {[-14, -5, 5, 14].map((x) => <path key={x} d={`M${420 + x * 0.8} ${BASE - 120}V${BASE - 4}`} className={styles.strand} />)}
          </g>
          <Joint s={s} verdict={verdict} kind={kind} />
          {iron && <g className={styles.iron}><path d={`M446 ${BASE - 6}L560 ${BASE - 92}L582 ${BASE - 66}z`} /><path d={`M570 ${BASE - 80}L770 ${BASE - 226}`} data-grip /></g>}
          {feed && <path d={`M392 ${BASE - 10}C330 ${BASE - 60} 240 ${BASE - 130} 90 ${BASE - 170}`} className={styles.solderWire} />}
          <g className={styles.thermo}>
            <rect x="806" y="86" width="22" height="388" rx="11" />
            <rect x="810" y={Y(s.pad)} width="14" height={470 - Y(s.pad)} rx="7" data-fill />
            <line x1="786" x2="832" y1={Y(MELTS)} y2={Y(MELTS)} />
            <text x="778" y={Y(MELTS) + 5}>{MELTS} °C melts</text>
            <text x="832" y="66">{Math.round(s.pad)} °C</text>
          </g>
        </svg>
        <div className={styles.meterSide}>
          <Options label="What are you soldering?" value={kind} onChange={clear} options={[{ id: 'small', label: 'Motor wire on a pad' }, { id: 'big', label: 'Battery wire in an XT60' }]} />
          <Slider label="Iron temperature" value={tip} min={250} max={450} step={10} onChange={setTip} format={(v) => `${v} °C`} />
          <p className={styles.small}>Good range for this job: {PADS[kind].best[0]} to {PADS[kind].best[1]} °C</p>
          <div className={styles.hands}>
            <button type="button" aria-pressed={iron} onClick={lift}>{iron ? 'Take the iron away' : 'Iron on the pad'}</button>
            <button type="button" aria-pressed={feed} onClick={() => setFeed(!feed)}>{feed ? 'Stop the solder' : 'Feed solder'}</button>
            <button type="button" onClick={() => clear()}>New pad</button>
          </div>
          <div className={styles.verdict} data-tone={verdict ? (verdict === 'good' ? 'good' : 'bad') : undefined} aria-live="polite"><b>{title}</b><p>{text}</p></div>
          <Missions missions={[
            { text: 'Make a good joint on the motor pad.', done: won['small-good'], after: 'Pad first, solder second. That order is the whole secret.' },
            { text: 'Make a bad one on purpose: feed the solder at once, before the pad is hot.', done: won['small-cold'] || won['big-cold'], after: 'Now you know how a cold joint looks. It is the most common fault on a first drone.' },
            { text: 'Make a good joint in the XT60.', done: won['big-good'], after: 'The thick brass and copper pull the heat away, so it needs a hotter iron, a wide tip and more time.' },
          ]} />
        </div>
      </div>
    </article>
  )
}
