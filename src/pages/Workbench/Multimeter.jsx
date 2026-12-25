import { useRef, useState } from 'react'
import { Missions, Options } from '@components/lesson/Scene.jsx'
import { DIALS, THINGS, read } from './meter.js'
import styles from './Workbench.module.css'

const JOBS = [
  { id: 'battery', label: 'A battery', say: 'How full is this 6S battery, and are all six cells healthy? The big yellow plug gives the whole battery. The small white plug lets you look at each cell.' },
  { id: 'board', label: 'A new board', say: 'You have just soldered this ESC. Before the battery goes on, check that plus and minus are not joined by a blob of solder.' },
  { id: 'wires', label: 'Two wires', say: 'One of these wires is broken inside, and you cannot see it. Find out which.' },
]
const TURN = { off: 0, dcv: 50, beep: 100, ohm: 150, amp: -60 }

// where each point is in the drawing, and where its name goes
const SPOT = {
  battery: { minus: [452, 446, '−'], plus: [538, 446, '+'], ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((n) => [`b${n}`, [672 + n * 44, 446, String(n + 1)]])) },
  board: { bat: [480, 200, 'Battery +'], gnd: [480, 330, 'Battery −'], five: [880, 200, '5 V'], usb: [880, 330, 'USB shell'] },
  wires: { a1: [440, 200, ''], a2: [930, 200, ''], c1: [440, 370, ''], c2: [930, 370, ''] },
}

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const tone = ctx.createOscillator()
    const level = ctx.createGain()
    tone.frequency.value = 2000
    level.gain.value = 0.04
    tone.connect(level).connect(ctx.destination)
    tone.start()
    tone.stop(ctx.currentTime + 0.35)
    tone.onended = () => ctx.close()
  } catch { /* no sound on this device: the words still say it */ }
}

function Thing({ id, fault }) {
  if (id === 'battery') {
    return (
      <g>
        <rect x="410" y="70" width="560" height="200" rx="18" className={styles.battery} />
        <rect x="410" y="120" width="560" height="46" className={styles.strap} />
        <text x="690" y="232" className={styles.onDark}>6S battery</text>
        <path d="M452 270v110" className={styles.minusWire} /><path d="M538 270v110" className={styles.plusWire} />
        <rect x="414" y="380" width="162" height="104" rx="14" className={styles.xt60} />
        {[0, 1, 2, 3, 4, 5, 6].map((n) => <path key={n} d={`M${730 + n * 18} 270C${730 + n * 18} 340 ${672 + n * 44} 330 ${672 + n * 44} 400`} className={n ? styles.thin : styles.thinDark} />)}
        <rect x="644" y="398" width="320" height="86" rx="10" className={styles.jst} />
      </g>
    )
  }
  if (id === 'board') {
    return (
      <g>
        <rect x="410" y="90" width="550" height="350" rx="16" className={styles.board} />
        {[[590, 130], [650, 130], [710, 130], [590, 350], [650, 350], [710, 350]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="44" height="44" rx="4" className={styles.chip} />)}
        <rect x="620" y="214" width="110" height="110" rx="6" className={styles.chip} />
        <rect x="846" y="296" width="114" height="68" rx="8" className={styles.metal} />
        <rect x="446" y="166" width="68" height="68" rx="8" className={styles.pad} /><rect x="446" y="296" width="68" height="68" rx="8" className={styles.pad} />
        <rect x="850" y="170" width="60" height="60" rx="8" className={styles.pad} />
        {fault && <path d="M462 214q-14 52 2 104q18 14 36 0q-8-52 0-104q-20-14-38 0z" className={styles.solder} />}
      </g>
    )
  }
  return (
    <g>
      {[[200, styles.plusWire], [370, styles.minusWire]].map(([y, c]) => <g key={y}><path d={`M480 ${y}C600 ${y - 60} 760 ${y + 60} 890 ${y}`} className={c} /><path d={`M440 ${y}h44M886 ${y}h44`} className={styles.bare} /></g>)}
    </g>
  )
}

function Probe({ colour, at, from }) {
  const side = colour === 'red' ? 1 : -1
  const [x, y] = at ?? [side > 0 ? 382 : 348, 500]
  const hx = x + side * 20
  const hy = y + 118
  return (
    <g className={styles.probe} data-colour={colour}>
      <path d={`M${from[0]} ${from[1]}C${from[0]} ${from[1] + 90} ${hx} ${hy + 120} ${hx} ${hy}`} data-lead />
      <path d={`M${x} ${y}L${x + side * 6} ${y + 34}`} data-tip />
      <path d={`M${x + side * 7} ${y + 38}L${hx} ${hy}`} data-grip />
    </g>
  )
}

export default function Multimeter() {
  const [job, setJob] = useState('battery')
  const [dial, setDial] = useState('off')
  const [hand, setHand] = useState('black') // the probe the next touch moves
  const [spots, setSpots] = useState({ black: null, red: null })
  const [fault, setFault] = useState(true)
  const [won, setWon] = useState({})
  const beeped = useRef(false)

  const result = read({ dial, thing: job, ...spots, fault })
  const settle = (next) => {
    const s = { dial, thing: job, ...spots, fault, ...next }
    const r = read(s)
    if (r.beep && !beeped.current) beep()
    beeped.current = Boolean(r.beep)
    const pair = [s.black, s.red].sort().join()
    const got = {}
    if (s.dial === 'dcv' && s.thing === 'battery' && s.black === 'minus' && s.red === 'plus') got.pack = true
    if (s.dial === 'dcv' && s.thing === 'battery' && pair === 'b3,b4') got.cell = true
    if ((s.dial === 'beep' || s.dial === 'ohm') && s.thing === 'board' && pair === 'bat,gnd') { if (s.fault) got.short = true; else got.clean = true }
    if ((s.dial === 'beep' || s.dial === 'ohm') && s.thing === 'wires' && pair === 'c1,c2') got.wire = true
    if (Object.keys(got).length) setWon((w) => ({ ...w, ...got }))
  }
  const touch = (id) => {
    const next = { ...spots, [hand]: id }
    setSpots(next)
    setHand(hand === 'black' ? 'red' : 'black')
    settle(next)
  }
  const turn = (id) => { setDial(id); settle({ dial: id }) }
  const change = (id) => { setJob(id); setSpots({ black: null, red: null }); setHand('black'); beeped.current = false }
  const red = dial === 'amp' ? [95, 560] : [245, 560]

  return (
    <article className={styles.lab} data-lesson="Use the multimeter">
      <h3>Use the multimeter</h3>
      <Options label="What do you want to check?" value={job} onChange={change} options={JOBS} />
      <p className={styles.say}>{JOBS.find((j) => j.id === job).say}</p>
      <div className={styles.meterBench}>
        <svg viewBox="0 0 1000 720" className={styles.drawing}>
          <title>A multimeter with two probes, and the thing you are testing</title>
          <rect x="30" y="40" width="280" height="560" rx="34" className={styles.case} />
          <rect x="48" y="58" width="244" height="524" rx="22" className={styles.face} />
          <rect x="66" y="78" width="208" height="104" rx="8" className={styles.lcd} data-danger={result.danger || undefined} />
          <text x="260" y="152" className={styles.digits}>{result.text}</text>
          {result.beep && <text x="80" y="106" className={styles.lcdNote}>beep</text>}
          {DIALS.map((d) => {
            const a = ((TURN[d.id] - 90) * Math.PI) / 180
            const x = 170 + 98 * Math.cos(a)
            const y = 350 + 98 * Math.sin(a)
            return (
              <g key={d.id} role="button" tabIndex={0} aria-label={`Turn the dial to ${d.name ?? 'off'}`} aria-pressed={dial === d.id} className={styles.mark} onClick={() => turn(d.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(d.id) } }}>
                <circle cx={x} cy={y} r="30" />
                <text x={x} y={y + 6}>{d.label}</text>
              </g>
            )
          })}
          <g className={styles.dial} style={{ transform: `rotate(${TURN[dial]}deg)` }}><circle cx="170" cy="350" r="56" /><rect x="164" y="300" width="12" height="42" rx="5" /></g>
          {[[95, '10 A'], [170, 'COM'], [245, 'V Ω']].map(([x, name]) => <g key={name} className={styles.socket}><circle cx={x} cy="552" r="16" /><text x={x} y="522">{name}</text></g>)}

          <Thing id={job} fault={fault} />
          {Object.entries(SPOT[job]).map(([id, [x, y, name]]) => (
            <g key={id} role="button" tabIndex={0} aria-label={`Touch ${THINGS[job].points[id].name} with the ${hand} probe`} className={styles.point} data-on={spots.black === id || spots.red === id || undefined} onClick={() => touch(id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(id) } }}>
              <circle cx={x} cy={y} r="24" data-hit />
              <circle cx={x} cy={y} r={job === 'battery' && id[0] === 'b' ? 13 : 17} />
              {name && <text x={x} y={job === 'board' ? y - 46 : y - 26} data-dark={job === 'board' || undefined}>{name}</text>}
            </g>
          ))}
          <Probe colour="black" at={spots.black && SPOT[job][spots.black]} from={[170, 552]} />
          <Probe colour="red" at={spots.red && SPOT[job][spots.red]} from={red} />
        </svg>
        <div className={styles.meterSide}>
          <ol>
            <li>Turn the dial. Press a mark around it.</li>
            <li>Touch a point with the <button type="button" data-colour="black" aria-pressed={hand === 'black'} onClick={() => setHand('black')}>black probe</button></li>
            <li>Touch another with the <button type="button" data-colour="red" aria-pressed={hand === 'red'} onClick={() => setHand('red')}>red probe</button></li>
          </ol>
          <p className={styles.reading} data-danger={result.danger || undefined} aria-live="polite">{result.note}</p>
          {job === 'board' && <button type="button" className={styles.fix} onClick={() => { setFault(!fault); settle({ fault: !fault }) }}>{fault ? 'Clean off the extra solder' : 'Put the solder blob back'}</button>}
          <Missions missions={[
            { text: 'Measure the voltage of the whole battery.', done: won.pack, after: 'About 22.8 V, or 3.8 V for each cell: a battery at storage level. A full one shows 25.2 V.' },
            { text: 'Find the weak cell. Touch two neighbouring pins of the white plug, one pair after the other.', done: won.cell, after: 'Cell 4 shows 3.52 V while the others have 3.85 V. Do not fly this battery. Retire it, or ask your trainer.' },
            { text: 'Find the short on the new board, clean it, and check again.', done: won.short && won.clean, after: 'With the battery on, that blob would have burnt the board in less than a second.' },
            { text: 'Find the broken wire.', done: won.wire, after: 'No beep, so the black wire is broken inside.' },
          ]} />
        </div>
      </div>
    </article>
  )
}
