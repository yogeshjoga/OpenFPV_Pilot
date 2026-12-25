import { useId, useState } from 'react'
import { Options, Scene, Toggles } from '@components/lesson/Scene.jsx'
import { Slider } from '../DroneHardware/parts.jsx'
import { BOARDS, ESCS, JOBS, JOINTS, LEAD_FREE, LINK, match, PACKS, SHEETS, spot, straight, TOO_HOT } from './build.js'
import styles from './Build.module.css'

/* ---- how hot ---- */

const [COOLEST, HOTTEST] = [150, 480]
const across = (t) => 40 + ((t - COOLEST) / (HOTTEST - COOLEST)) * 820

export function HeatGuide() {
  const [id, setId] = useState('motor')
  const [free, setFree] = useState([])
  const j = JOINTS.find((x) => x.id === id)
  const [from, to] = j.heat.map((t) => t + (free.length ? LEAD_FREE : 0))
  return (
    <Scene
      name="How hot?"
      title="How hot should the iron be?"
      say={<><b>{from} to {to} °C.</b> {j.say}</>}
      picture={(
        <div className={styles.heat}>
          <svg viewBox="0 0 900 190" role="img" aria-label={`A scale of temperatures. The right range for this joint is ${from} to ${to} degrees`}>
            <rect x="40" y="80" width="820" height="34" rx="17" className={styles.track} />
            <rect x={across(TOO_HOT)} y="80" width={860 - across(TOO_HOT)} height="34" rx="17" className={styles.tooHot} />
            <rect x={across(from)} y="70" width={across(to) - across(from)} height="54" rx="12" className={styles.right} />
            <text x={across((from + to) / 2)} y="52" className={styles.big}>{from} to {to} °C</text>
            <path d={`M${across(183)} 74V122`} className={styles.mark} />
            <text x={across(183)} y="152" className={styles.small}>solder melts, 183</text>
            <text x={across(TOO_HOT) - 10} y="152" className={styles.small}>pads lift, {TOO_HOT}</text>
          </svg>
          <dl>
            <div><dt>Where</dt><dd>{j.where}</dd></div>
            <div><dt>Tip</dt><dd>{j.tip}</dd></div>
            <div><dt>Time on the joint</dt><dd>{j.time}</dd></div>
            <div><dt>Wire</dt><dd>{j.wire}</dd></div>
          </dl>
        </div>
      )}
      moreLabel="Why not simply use 450 °C?"
      more={<p>A hot iron does not make a better joint. Above about {TOO_HOT} °C the flux burns away before it can clean the metal, the tip turns black, and the glue under the pads gives up. If solder does not flow at the right temperature, use a wider tip or add flux. Do not turn the heat up.</p>}
    >
      <Options label="Joint" value={id} onChange={setId} options={JOINTS} />
      <Toggles label="Solder" value={free} onToggle={() => setFree(free.length ? [] : ['free'])} options={[{ id: 'free', label: 'My solder is lead-free', note: `about ${LEAD_FREE} °C more` }]} />
    </Scene>
  )
}

/* ---- the data sheet ---- */

export function DataSheet({ kind, question }) {
  const [at, setAt] = useState(0)
  const { name, title, rows } = SHEETS[kind]
  const [line, , means, decides] = rows[at]
  return (
    <Scene
      name={`The ${name === 'ESC' ? 'ESC' : 'flight controller'} sheet`}
      title={question}
      say={<><b>{line}.</b> {means}</>}
      picture={(
        <div className={styles.sheet}>
          <h4>{title}</h4>
          <p>Data sheet. Press a line.</p>
          <ul>
            {rows.map(([label, value], i) => (
              <li key={label}><button type="button" aria-pressed={i === at} onClick={() => setAt(i)}><span>{label}</span><b>{value}</b></button></li>
            ))}
          </ul>
        </div>
      )}
    >
      <p className={styles.note}><b>What you do with it:</b> {decides}</p>
    </Scene>
  )
}

/* ---- the cable between the two boards ---- */

const SAYS = { good: 'Right', wrong: 'Wrong signal', burn: 'Burns' }
export function Harness() {
  const [kind, setKind] = useState('esc')
  const pins = straight(LINK.fc, LINK[kind])
  const bad = pins.filter((p) => p.state === 'burn').length
  return (
    <Scene
      name="Compare the two plugs"
      title="Same plug, same order?"
      say={bad === 0
        ? <><b>All eight names match.</b> TLM on the ESC goes to an RX pad, because the ESC talks and the controller listens.</>
        : <><b>Do not plug this in.</b> Both plugs have eight pins and the cable fits, but battery voltage would go to the wrong pin. Both boards can burn at once.</>}
      picture={(
        <table className={styles.pins}>
          <thead><tr><th scope="col">Pin</th><th scope="col">Flight controller</th><th scope="col">ESC</th><th scope="col">Result</th></tr></thead>
          <tbody>{pins.map((p, i) => <tr key={p.fc} data-state={p.state}><td>{i + 1}</td><td>{p.fc}</td><td>{p.esc}</td><td>{SAYS[p.state]}</td></tr>)}</tbody>
        </table>
      )}
      moreLabel="And if they do not match?"
      more={<p>Do not force it and do not guess. Lift the small plastic tongue of each pin with a needle, pull the pin out and put it into the right hole, one wire at a time. Or cut the cable and solder each wire to the pad with the right name. Then check all eight again with the meter, from board to board.</p>}
    >
      <Options label="ESC" value={kind} onChange={setKind} options={[{ id: 'esc', label: 'ER60', note: 'made for this controller' }, { id: 'other', label: 'An ESC of another brand', note: 'an example' }]} />
    </Scene>
  )
}

/* ---- does the battery fit? ---- */

export function BatteryMatch() {
  const [esc, setEsc] = useState('er60')
  const [cells, setCells] = useState(6)
  const [kv, setKv] = useState(1950)
  const [pack, setPack] = useState('race')
  const r = match({ esc, cells, kv, pack })
  return (
    <Scene
      name="Match battery, ESC and motor"
      title="Will it fly, or will it burn?"
      say={{ good: <><b>These parts fit together.</b> Change one of them and see what happens.</>, warn: <><b>It works, with care.</b> Read the yellow line.</>, bad: <><b>Do not build this.</b> Read the red line.</> }[r.tone]}
      picture={<ul className={styles.verdicts} aria-live="polite">{r.lines.map(([tone, text]) => <li key={text} data-tone={tone}><b>{{ good: 'Fits', warn: 'Careful', bad: 'Stop' }[tone]}</b>{text}</li>)}</ul>}
      moreLabel="What do S, KV and C mean?"
      more={<><p><b>S</b> is the number of cells in a row. Each full cell has 4.2 V, so 4S is 16.8 V and 6S is 25.2 V.</p><p><b>KV</b> is how many turns a minute the motor makes for each volt, without a propeller. More volts need a lower KV. On 5-inch propellers, 4S likes about 2300 to 2800 KV and 6S about 1600 to 2000 KV.</p><p><b>C</b> says how fast the battery can be emptied. Amps = capacity in Ah times C. A 1300 mAh pack with 100C promises 130 A. Many labels promise more than the pack can do, so leave some room.</p></>}
    >
      <Options label="ESC" value={esc} onChange={setEsc} options={Object.entries(ESCS).map(([id, e]) => ({ id, label: e.name, note: `${e.cells[0]}S to ${e.cells[1]}S, ${e.amps} A` }))} />
      <Slider label="Battery cells" value={cells} min={3} max={8} onChange={setCells} format={(v) => `${v}S`} />
      <Slider label="Motor KV" value={kv} min={1300} max={2900} step={50} onChange={setKv} />
      <Options label="Battery" value={pack} onChange={setPack} options={Object.entries(PACKS).map(([id, p]) => ({ id, label: p.name }))} />
    </Scene>
  )
}

/* ---- which motor goes where ---- */

const CORNERS = { M4: [110, 120, 'front left'], M2: [790, 120, 'front right'], M3: [110, 500, 'rear left'], M1: [790, 500, 'rear right'] }
const PHOTO = { x: 270, y: 135, w: 360, h: 343 }
export function MotorMap() {
  const [at, setAt] = useState('M1')
  const [, , place] = CORNERS[at]
  return (
    <Scene
      name="Which motor goes where"
      title="Every motor has its own number"
      say={<><b>{at} is the {place} motor.</b> Its three wires go to the three pads marked {at}. Which of the three goes to which pad does not matter yet.</>}
      picture={(
        <svg viewBox="0 0 900 620" role="img" aria-label={`The ESC between four motors. ${at}, ${place}, is shown`}>
          <text x="450" y="44" className={styles.big}>front</text>
          <path d="M450 62V108M434 80L450 60L466 80" className={styles.front} />
          <image href="/images/boards/er60-esc-front.webp" x={PHOTO.x} y={PHOTO.y} width={PHOTO.w} height={PHOTO.h} />
          {Object.entries(CORNERS).map(([m, [cx, cy]]) => (
            <g key={m} data-on={m === at || undefined} className={styles.motor} onClick={() => setAt(m)}>
              {['a', 'b', 'c'].map((k, i) => {
                const p = spot('esc', m.toLowerCase() + k)
                const [x, y] = [PHOTO.x + p.x * PHOTO.w, PHOTO.y + p.y * PHOTO.h]
                const s = cx < 450 ? -1 : 1
                return <path key={k} d={`M${x} ${y}C${x + s * 90} ${y} ${cx - s * 60} ${cy + (i - 1) * 16} ${cx} ${cy + (i - 1) * 16}`} />
              })}
              <circle cx={cx} cy={cy} r="62" />
              <text x={cx} y={cy + 11}>{m}</text>
            </g>
          ))}
        </svg>
      )}
      moreLabel="And if a motor turns the wrong way?"
      more={<p>That is normal. Change any two of its three wires, or reverse the motor in the ESC setup program. Betaflight shows which way each motor must turn. Test it later with the propellers off.</p>}
    >
      <Options label="Motor" value={at} onChange={setAt} options={Object.entries(CORNERS).map(([id, c]) => ({ id, label: id, note: c[2] }))} />
    </Scene>
  )
}

/* ---- wire a part to the flight controller ---- */

const SIDE = 430
export function Connect({ jobs, name, title, more, moreLabel }) {
  const arrow = useId()
  const [job, setJob] = useState(jobs[0].id)
  const [at, setAt] = useState(0)
  const { part, face, wires } = JOBS[job]
  const [pin, pad, , why] = wires[at]
  const label = (id) => BOARDS.fc.pads.find((p) => p.id === id).label
  const top = (face === 'back' ? 300 : 400) - ((wires.length - 1) * 58) / 2 // a plug at the bottom edge: the part stands lower, so its wires stay off the board
  const board = { x: 440, y: face === 'back' ? 80 : 40 }
  // the wire shown is drawn last, so it lies on top
  const order = wires.map((_, i) => i).sort((a, b) => (a === at) - (b === at))
  return (
    <Scene
      name={name}
      title={title}
      say={<><b>{pin} goes to {label(pad)}.</b> {why}</>}
      picture={(
        <svg viewBox="0 0 900 600" role="img" aria-label={`${part}: ${pin} goes to the pad ${label(pad)} on the flight controller`} aria-describedby={arrow}>
          <desc id={arrow}>The {face} of the flight controller with a wire from each pin of the part</desc>
          <image href={`/images/boards/er-h7-fc-${face}.webp`} x={board.x} y={board.y} width={SIDE} height={SIDE} />
          <text x={board.x + SIDE / 2} y={board.y - 18} className={styles.small}>flight controller, {face}</text>
          <rect x="30" y={top - 44} width="190" height={wires.length * 58 + 30} rx="16" className={styles.part} />
          <text x="30" y={top - 62} className={styles.small} data-start>{part}</text>
          {order.map((i) => {
            const [text, id, colour] = wires[i]
            const p = spot('fc', id, face)
            const [x, y] = [board.x + p.x * SIDE, board.y + p.y * SIDE]
            const py = top + i * 58
            const end = face === 'front' ? `${x} ${y + 150}` : `${x - 110} ${p.y < 0.1 ? y - 40 : y}`
            return (
              <g key={text} className={styles.wire} data-colour={colour} data-on={i === at || undefined} onClick={() => setAt(i)}>
                <path d={`M206 ${py}C330 ${py} ${end} ${x} ${y}`} data-edge />
                <path d={`M206 ${py}C330 ${py} ${end} ${x} ${y}`} />
                <circle cx="206" cy={py} r="9" />
                <circle cx={x} cy={y} r={i === at ? 11 : 5} data-pad />
                <text x="186" y={py + 7}>{text}</text>
              </g>
            )
          })}
        </svg>
      )}
      more={more}
      moreLabel={moreLabel}
    >
      {jobs.length > 1 && <Options label="Part" value={job} onChange={(id) => { setJob(id); setAt(0) }} options={jobs} />}
      <Options label="Wire" value={String(at)} onChange={(i) => setAt(Number(i))} options={wires.map(([text, id], i) => ({ id: String(i), label: `${text} to ${label(id)}` }))} />
    </Scene>
  )
}
