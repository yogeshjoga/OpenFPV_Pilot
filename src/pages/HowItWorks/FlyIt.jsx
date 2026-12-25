import { useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Missions } from '@components/lesson/Scene.jsx'
import { useFrame } from '../FpvPiloting/useFrame.js'
import Scene3D from '../DroneHardware/widgets/Scene3D.jsx'
import { HOVER, HOVERING, fly } from './flight.js'
import { createField } from './scenes.js'
import Motors from './Motors.jsx'
import styles from './HowItWorks.module.css'

const KEYS = { KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', ArrowUp: 'forward', ArrowDown: 'back', ArrowLeft: 'rollLeft', ArrowRight: 'rollRight' }
const SPAN = 10 // seconds on the charts
const EVERY = 0.1
const DEG = 180 / Math.PI
const CENTRE = { throttle: HOVER, yaw: 0, pitch: 0, roll: 0 }
const clamp = (v) => Math.min(1, Math.max(-1, v))

// A stick to drag. `value` is { side, up }, each -1 to 1. A stick with `stays` keeps its height when it is let go, like a throttle.
function Pad({ label, names, value, onMove, stays }) {
  const box = useRef(null)
  const move = (e) => {
    const r = box.current.getBoundingClientRect()
    onMove({ side: clamp(((e.clientX - r.left) / r.width) * 2.5 - 1.25), up: clamp(1.25 - ((e.clientY - r.top) / r.height) * 2.5) })
  }
  const end = () => onMove({ side: 0, up: stays ? null : 0 })
  return (
    <div className={styles.pad}>
      <div
        ref={box}
        role="img"
        aria-label={`${label}. Drag it, or use the keys.`}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e) }}
        onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e) }}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <i style={{ left: `${50 + value.side * 40}%`, top: `${50 - value.up * 40}%` }} />
      </div>
      <p><b>{label}</b>{names}</p>
    </div>
  )
}

const W = 520
const LEFT = 48
const RIGHT = 12
const ROW = 172
const X = (t) => LEFT + (t / SPAN) * (W - LEFT - RIGHT)

// one of the three charts; all of them share the time line under the last one
function Row({ index, title, lines, lo, hi, ticks, unit, log }) {
  const top = index * ROW + 26
  const bottom = (index + 1) * ROW - 12
  const y = (v) => bottom - ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * (bottom - top)
  const from = log.length ? log[log.length - 1].t - SPAN : 0
  return (
    <g>
      <text x={LEFT} y={top - 10} className={styles.rowTitle}>{title}</text>
      {lines.length > 1 && lines.map((l, i) => (
        <g key={l.name} transform={`translate(${W - RIGHT - (lines.length - i) * 92}, ${top - 14})`}>
          <line x2="16" className={styles[l.tone]} />
          <text x="22" y="4">{l.name}</text>
        </g>
      ))}
      {ticks.map((v) => (
        <g key={v}>
          <line x1={LEFT} x2={W - RIGHT} y1={y(v)} y2={y(v)} data-grid />
          <text x={LEFT - 8} y={y(v) + 4} textAnchor="end">{v}{unit}</text>
        </g>
      ))}
      {lines.map((l) => <polyline key={l.name} className={styles[l.tone]} points={log.map((p) => `${X(Math.max(0, p.t - from)).toFixed(1)},${y(l.of(p)).toFixed(1)}`).join(' ')} />)}
    </g>
  )
}

const mean = (a, b) => ((a + b) / 2) * 100

export default function FlyIt() {
  const drone = useRef({ drone: HOVERING })
  const sticks = useRef({ ...CENTRE })
  const keys = useRef(new Set())
  const clock = useRef({ t: 0, next: 0 })
  const [log, setLog] = useState([])
  const [show, setShow] = useState({ s: HOVERING, ...CENTRE })
  const [on, setOn] = useState(false) // nothing moves until the student takes the sticks

  useFrame((dt) => {
    const k = keys.current
    const st = sticks.current
    const ease = (name, plus, minus) => {
      const want = (k.has(plus) ? 0.8 : 0) - (k.has(minus) ? 0.8 : 0)
      if (want || st[`${name}Key`]) { st[name] += (want - st[name]) * Math.min(1, dt * 9); st[`${name}Key`] = want !== 0 || Math.abs(st[name]) > 0.02 }
    }
    if (k.has('up')) st.throttle = Math.min(1, st.throttle + dt * 0.45)
    if (k.has('down')) st.throttle = Math.max(0, st.throttle - dt * 0.45)
    ease('yaw', 'right', 'left')
    ease('pitch', 'forward', 'back')
    ease('roll', 'rollRight', 'rollLeft')
    const s = fly(drone.current.drone, st, dt)
    drone.current = { drone: s }
    const c = clock.current
    c.t += dt
    if (c.t >= c.next) {
      c.next = c.t + EVERY
      setLog((l) => [...l.filter((p) => p.t > c.t - SPAN), { t: c.t, h: s.h, pitch: s.pitch * DEG, roll: s.roll * DEG, front: mean(s.motors[0], s.motors[1]), rear: mean(s.motors[2], s.motors[3]) }])
      setShow({ s, throttle: st.throttle, yaw: st.yaw, pitch: st.pitch, roll: st.roll })
    }
  }, on)

  const start = () => setOn(true)
  const reset = () => {
    drone.current = { drone: HOVERING }
    sticks.current = { ...CENTRE }
    clock.current = { t: 0, next: 0 }
    setLog([])
    setShow({ s: HOVERING, ...CENTRE })
  }
  const onKey = (down) => (e) => {
    const name = KEYS[e.code]
    if (!name || e.ctrlKey || e.metaKey || e.altKey) return
    e.preventDefault()
    if (down) { keys.current.add(name); start() } else keys.current.delete(name)
  }
  const s = show.s
  const slow = Math.hypot(s.vx, s.vz, s.vh) < 0.5
  const turned = Math.abs(((s.heading * DEG) % 360))

  return (
    <article className={styles.fly} data-lesson="Take the sticks">
      <h3>Take the sticks</h3>
      <p className={styles.flyText}>Drag the two sticks with your mouse or finger. Or click on the picture and use the keys: W and S for throttle, A and D to turn, and the arrow keys to move. Let go, and the drone levels itself.</p>
      <div className={styles.cockpit}>
        <div className={styles.field} tabIndex={0} role="application" aria-label="Flying field. W and S throttle, A and D yaw, arrow keys pitch and roll." onKeyDown={onKey(true)} onKeyUp={onKey(false)} onBlur={() => keys.current.clear()}>
          <Scene3D create={createField} stateRef={drone} view={[-640, 330, 0]} target={[0, 90, 0]} minDistance={300} maxDistance={1100} hint="" label="The drone over a small flying field with a white pad and an orange pad" />
          <div className={styles.motorCard}><b>Motor power, %</b><Motors motors={s.motors} /></div>
          <button type="button" className={styles.replay} onClick={reset}><RotateCcw size={16} aria-hidden="true" /> Start again</button>
        </div>
        <div className={styles.pads}>
          <Pad label="Left stick" names="Throttle and yaw" stays value={{ side: show.yaw, up: show.throttle * 2 - 1 }} onMove={({ side, up }) => { start(); sticks.current.yaw = side; if (up !== null) sticks.current.throttle = (up + 1) / 2 }} />
          <Pad label="Right stick" names="Pitch and roll" value={{ side: show.roll, up: show.pitch }} onMove={({ side, up }) => { start(); sticks.current.roll = side; sticks.current.pitch = up }} />
        </div>
        <figure className={styles.charts}>
          <svg viewBox={`0 0 ${W} ${3 * ROW + 26}`} role="img" aria-label={`Height ${s.h.toFixed(1)} metres, forward lean ${Math.round(s.pitch * DEG)} degrees, sideways lean ${Math.round(s.roll * DEG)} degrees`}>
            <Row index={0} title="Height" log={log} lo={0} hi={4} ticks={[0, 2, 4]} unit=" m" lines={[{ name: 'Height', tone: 'blue', of: (p) => p.h }]} />
            <Row index={1} title="Lean" log={log} lo={-30} hi={30} ticks={[-30, 0, 30]} unit="°" lines={[{ name: 'Forward', tone: 'blue', of: (p) => p.pitch }, { name: 'Right', tone: 'orange', of: (p) => p.roll }]} />
            <Row index={2} title="Motor power" log={log} lo={0} hi={100} ticks={[0, 50, 100]} unit="%" lines={[{ name: 'Front two', tone: 'blue', of: (p) => p.front }, { name: 'Rear two', tone: 'orange', of: (p) => p.rear }]} />
            {[0, 5, 10].map((t) => <text key={t} x={X(t)} y={3 * ROW + 10} textAnchor={t === 0 ? 'start' : t === 10 ? 'end' : 'middle'}>{t === 10 ? 'now' : `${SPAN - t} s ago`}</text>)}
          </svg>
          <figcaption>The last ten seconds of your flight. All three charts share one time line, so look straight up and down to see what caused what.</figcaption>
        </figure>
      </div>
      <Missions missions={[
        { text: 'Climb to about 2.5 metres and hold it there.', done: on && Math.abs(s.h - 2.5) < 0.35 && Math.abs(s.vh) < 0.25, after: 'You found the hover point again: all four motors near 50 %.' },
        { text: 'Turn to the side, a quarter turn or more, without moving away.', done: turned > 80 && Math.hypot(s.x, s.z) < 0.8, after: 'Only yaw does that. Lean stayed at zero on the chart.' },
        { text: 'Fly to the orange pad and stop above it.', done: Math.hypot(s.x - 2, s.z) < 0.5 && slow, after: 'To stop, you had to lean back for a moment. A drone has no brakes in the air.' },
        { text: 'Land on the orange pad.', done: Math.hypot(s.x - 2, s.z) < 0.6 && s.h === 0, after: 'Gently is the art. Good pilots let it sink slowly over the last half metre.' },
      ]} />
    </article>
  )
}
