import { useState } from 'react'
import { Options, Scene, Toggles } from '@components/lesson/Scene.jsx'
import { Slider } from '../DroneHardware/parts.jsx'
import { FULL, LIMIT, POWERS, RATES, advice, flight, heard, heardLoss, reachTimes } from './radios.js'
import styles from './RadioControllers.module.css'

/* ---- one stick move and its answer ---- */

const STOPS = [
  { y: 50, name: 'Your thumb', up: 'pushes the stick', down: 'sees and hears it' },
  { y: 145, name: 'Radio', up: 'turns it into a number', down: 'shows the numbers' },
  { y: 240, name: 'The air', up: 'carries it as radio waves', down: 'carries them back' },
  { y: 335, name: 'Receiver', up: 'catches it on the model', down: 'sends them down' },
  { y: 430, name: 'The model', up: 'motors or servos move', down: 'measures its battery' },
]

export function Journey() {
  const [way, setWay] = useState('up')
  const up = way === 'up'
  return (
    <Scene
      name="One stick move"
      title="Where does your stick move go?"
      say={up ? 'From your thumb to the motors, hundreds of times every second. The whole trip takes less time than a blink.' : 'The model answers on the same link. Battery voltage, signal strength and position come back to your radio. This answer is called telemetry.'}
      picture={(
        <svg viewBox="0 0 520 480" className={styles.journey} data-way={way} role="img" aria-label={up ? 'A command going from thumb to radio, through the air, to the receiver and the model' : 'Telemetry going back from the model to the radio'}>
          <line x1="50" x2="50" y1="50" y2="430" className={styles.wire} />
          <line x1="50" x2="50" y1="175" y2="305" className={styles.air} />
          {STOPS.map((s, i) => (
            <g key={s.name}>
              <circle cx="50" cy={s.y} r="30" className={i === 2 ? styles.wave : styles.stop} />
              <text x="50" y={s.y + 9} className={styles.number}>{up ? i + 1 : 5 - i}</text>
              <text x="105" y={s.y - 4} className={styles.stopName}>{s.name}</text>
              <text x="105" y={s.y + 22} className={styles.stopText}>{up ? s.up : s.down}</text>
            </g>
          ))}
          <circle cx="50" r="9" className={styles.pulse} />
        </svg>
      )}
    >
      <Options label="Direction" options={[{ id: 'up', label: 'Control', note: 'you to the model' }, { id: 'down', label: 'Telemetry', note: 'the model to you' }]} value={way} onChange={setWay} />
    </Scene>
  )
}

/* ---- rate, band, power and range ---- */

export function RangeLab() {
  const [band, setBand] = useState(2400)
  const [rates, setRates] = useState({ 900: '900-50', 2400: '2400-250' })
  const [step, setStep] = useState(POWERS.indexOf(100))
  const mode = RATES.find((r) => r.id === rates[band])
  const mW = POWERS[step]
  const times = reachTimes(mW, mode)
  const wide = Math.min(100, 4 + 96 * (Math.log10(times / 0.2) / Math.log10(20 / 0.2)))
  return (
    <Scene
      name="Range, speed and power"
      title="What makes a link reach farther?"
      say={times > 1.05 ? 'Farther than our starting point. See what you paid for it: a slower link, a longer antenna, or more battery and heat.' : times < 0.95 ? 'Shorter than our starting point. A quick link needs a stronger signal to be understood.' : 'This is our starting point: 2.4 GHz, 250 messages a second, 100 mW. Change one thing at a time.'}
      picture={(
        <div className={styles.lab}>
          <dl className={styles.readings}>
            <div><dt>Reach, compared with the start</dt><dd>{times < 10 ? times.toFixed(1) : Math.round(times)} times</dd></div>
            <div><dt>Time between two messages</dt><dd>{(1000 / mode.rate).toFixed(mode.rate > 200 ? 0 : 1)} ms</dd></div>
            <div><dt>Weakest signal it understands</dt><dd>{mode.limit} dBm</dd></div>
          </dl>
          <div className={styles.reach} role="img" aria-label={`Reach ${times.toFixed(1)} times the starting point`}><span style={{ width: `${wide}%` }} /></div>
          <p className={styles.note}>Worked out for open air and plain antennas. Trees, walls, your own body and Wi-Fi take away far more than these settings give. The makers of ELRS say that where other signals disturb you, doubling the power may add only about 10% of range.</p>
        </div>
      )}
      moreLabel="Three rules to keep"
      more={(
        <ul className={styles.list}>
          <li><b>First clear the view.</b> Nothing between you and the model beats every setting here.</li>
          <li><b>Then slow the link.</b> 50 or 150 messages a second is plenty for a calm long flight. Racing pilots use 250 or 500.</li>
          <li><b>Power comes last.</b> Four times the power only doubles the reach.</li>
        </ul>
      )}
    >
      <Options label="Band" options={[{ id: 2400, label: '2.4 GHz', note: 'small antennas' }, { id: 900, label: '900 MHz', note: 'bends round trees better' }]} value={band} onChange={setBand} />
      <Options label="Messages each second" options={RATES.filter((r) => r.band === band).map((r) => ({ id: r.id, label: `${r.rate} Hz` }))} value={rates[band]} onChange={(id) => setRates((now) => ({ ...now, [band]: id }))} />
      <Slider label="Power" value={step} min={0} max={POWERS.length - 1} onChange={setStep} format={(i) => `${POWERS[i]} mW`} />
    </Scene>
  )
}

/* ---- how to point the antenna ---- */

const LOBE = Array.from({ length: 121 }, (_, i) => {
  const a = (i * 3 * Math.PI) / 180
  const r = 175 * heard(i * 3)
  return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`
}).join('L')

export function AntennaLab() {
  const [angle, setAngle] = useState(0)
  const lost = heardLoss(angle)
  const level = lost > 10 ? 'bad' : lost > 2 ? 'warn' : 'good'
  return (
    <Scene
      name="Point the antenna"
      title="Never point the tip at the model"
      say={level === 'bad' ? 'The tip looks at the drone, and almost nothing leaves an antenna at its tip. This is the most common mistake.' : level === 'warn' ? 'Better. Turn it more, until its side faces the drone.' : 'Right. The side of the antenna faces the drone, so the signal is at its strongest.'}
      picture={(
        <svg viewBox="0 0 1000 450" role="img" aria-label={`An antenna turned ${angle} degrees away from the drone. Signal ${level === 'good' ? 'strong' : level === 'warn' ? 'medium' : 'very weak'}`}>
          <g transform="translate(300 215)">
            <line x1="0" x2="545" y1="0" y2="0" className={styles.sight} data-level={level} />
            <g transform={`rotate(${-angle})`}>
              <path d={`M${LOBE}Z`} className={styles.lobe} />
              <rect x="-62" y="-11" width="124" height="22" rx="11" className={styles.antenna} />
              <circle cx="62" r="8" className={styles.tip} />
            </g>
          </g>
          <g transform="translate(870 215)">
            <rect x="-58" y="-6" width="116" height="12" rx="6" className={styles.carbon} />
            <rect x="-24" y="-28" width="48" height="24" rx="6" className={styles.battery} />
            {[-52, 52].map((x) => <g key={x}><rect x={x - 8} y="-22" width="16" height="18" rx="3" className={styles.orange} /><ellipse cx={x} cy="-25" rx="40" ry="5" className={styles.disc} /></g>)}
          </g>
          <text x="300" y="435" className={styles.word}>your radio&apos;s antenna</text>
          <text x="870" y="285" className={styles.word}>drone</text>
        </svg>
      )}
    >
      <Slider label="Turn the antenna" value={angle} min={0} max={90} step={5} onChange={setAngle} format={(v) => `${v}°`} />
      <p className={styles.state} data-level={level}><b>{level === 'good' ? 'Strong signal' : level === 'warn' ? 'Some signal lost' : 'Most of the signal lost'}</b> {lost >= 30 ? 'More than 99% of the power is wasted.' : lost < 0.1 ? 'Nothing is wasted.' : `${Math.round((1 - 10 ** (-lost / 10)) * 100)}% of the power is wasted.`}</p>
      <ul className={styles.list}>
        <li>A bar antenna: unfold it, so its long side faces the model.</li>
        <li>A stick antenna: stand it up like a candle.</li>
        <li>Turn your body with the model. You are mostly water, and water blocks 2.4 GHz.</li>
      </ul>
    </Scene>
  )
}

/* ---- the numbers on the screen ---- */

const PLACE = [{ id: 'trees', label: 'Trees between you and the drone' }]

export function TelemetryLab() {
  const [metres, setMetres] = useState(200)
  const [minutes, setMinutes] = useState(1)
  const [on, setOn] = useState([])
  const now = flight({ metres, minutes, trees: on.includes('trees') })
  const say = advice(now)
  const tiles = [
    { name: 'Link quality', value: `${now.lq}%`, bad: now.lq < 50, warn: now.lq < 80 },
    { name: 'Signal (RSSI)', value: `${now.signal} dBm`, bad: now.signal <= LIMIT + 3, warn: now.signal <= LIMIT + 10 },
    { name: 'Battery', value: `${now.volts.toFixed(1)} V`, bad: now.cell < 3.5, warn: now.cell < 3.65 },
    { name: 'One cell', value: `${now.cell.toFixed(2)} V`, bad: now.cell < 3.5, warn: now.cell < 3.65 },
    { name: 'Distance (GPS)', value: metres < 1000 ? `${metres} m` : `${(metres / 1000).toFixed(1)} km` },
    { name: 'Flight time', value: `${Math.floor(minutes)}:${String(Math.round((minutes % 1) * 60)).padStart(2, '0')}` },
  ]
  return (
    <Scene
      name="Read the screen"
      title="Fly away and watch the numbers"
      say="Move the drone and the clock, and see which number warns you first. A real radio also speaks these warnings, so your eyes can stay on the drone."
      picture={(
        <div className={styles.radioScreen} data-level={say.level}>
          <p className={styles.bar}><b>EGIRE ROBOTICS</b><span>5-inch quad</span></p>
          <dl>{tiles.map((t) => <div key={t.name} data-level={t.bad ? 'bad' : t.warn ? 'warn' : undefined}><dt>{t.name}</dt><dd>{t.value}</dd></div>)}</dl>
          <p className={styles.advice} aria-live="polite">{say.text}</p>
        </div>
      )}
      moreLabel="Where do these numbers come from?"
      more={(
        <p>A teaching example: a 6S battery that starts at {FULL} volts, a radio at 100 mW and 250 Hz whose limit is {LIMIT} dBm, and trees that take away 14 dB. Your own drone will show other numbers. The order in which they warn you stays the same.</p>
      )}
    >
      <Slider label="Distance" value={metres} min={50} max={3000} step={50} onChange={setMetres} format={(v) => (v < 1000 ? `${v} m` : `${(v / 1000).toFixed(1)} km`)} />
      <Slider label="Minutes in the air" value={minutes} min={0} max={7} step={0.5} onChange={setMinutes} format={(v) => `${v} min`} />
      <Toggles label="Place" options={PLACE} value={on} onToggle={(id) => setOn((x) => (x.includes(id) ? [] : [id]))} />
    </Scene>
  )
}
