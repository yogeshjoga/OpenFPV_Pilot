import { useEffect, useRef, useState } from 'react'
import { Gamepad2 } from 'lucide-react'
import { useOnShow } from '@components/lesson/onShow.js'
import { mostMoved } from './gamepad.js'
import styles from './SimulatorSetup.module.css'

const ASKS = [
  { id: 'throttle', ask: 'Left stick: pull it fully down, press "Ready", then push it fully up.' },
  { id: 'yaw', ask: 'Left stick: let it rest in the middle, press "Ready", then push it fully right.' },
  { id: 'pitch', ask: 'Right stick: let it rest, press "Ready", then push it fully up.' },
  { id: 'roll', ask: 'Right stick: let it rest, press "Ready", then push it fully right.' },
]

function Gimbal({ x, y, left, label }) {
  return (
    <figure className={styles.gimbal}>
      <svg viewBox="0 0 120 120" role="img" aria-label={label}>
        <rect x="6" y="6" width="108" height="108" rx="20" />
        <path d="M60 18 V102 M18 60 H102" />
        <circle cx={60 + x * 40} cy={60 - y * 40} r="13" />
      </svg>
      <figcaption>{left ? 'Throttle and yaw' : 'Pitch and roll'}</figcaption>
    </figure>
  )
}

// Reads a radio or gamepad plugged into this computer (the browser's Gamepad API), finds which channel each stick is on, and shows them moving.
export default function RadioTest() {
  const showing = useOnShow()
  const [name, setName] = useState('')
  const [axes, setAxes] = useState([])
  const [map, setMap] = useState({}) // { throttle: { axis, sign }, ... }
  const [armed, setArmed] = useState(null) // the reading when "Ready" was pressed
  const live = useRef({})
  const missing = ASKS.find((a) => !map[a.id])
  useEffect(() => { live.current = { armed, missing, map } })

  useEffect(() => {
    if (!showing || !navigator.getGamepads) return undefined
    let frame = 0
    const read = () => {
      frame = requestAnimationFrame(read)
      const pad = [...navigator.getGamepads()].find(Boolean)
      setName(pad?.id ?? '')
      if (!pad) return
      const now = [...pad.axes]
      setAxes((old) => (old.length === now.length && old.every((v, i) => Math.abs(v - now[i]) < 0.004) ? old : now))
      const { armed: from, missing: want, map: known } = live.current
      if (!from || !want) return
      const taken = Object.values(known).map((m) => m.axis)
      const axis = mostMoved(from.map((v, i) => (taken.includes(i) ? now[i] : v)), now)
      if (axis < 0) return
      setMap((m) => ({ ...m, [want.id]: { axis, sign: now[axis] > from[axis] ? 1 : -1 } }))
      setArmed(null)
    }
    frame = requestAnimationFrame(read)
    return () => cancelAnimationFrame(frame)
  }, [showing])

  const value = (id) => (map[id] ? Math.max(-1, Math.min(1, (axes[map[id].axis] ?? 0) * map[id].sign)) : 0)
  return (
    <div className={styles.test}>
      <p className={styles.found} aria-live="polite" data-found={Boolean(name) || undefined}>
        <Gamepad2 size={20} aria-hidden="true" />
        {name ? `Found: ${name}` : 'No controller found yet. Plug it in, then move a stick.'}
      </p>
      <div className={styles.gimbals}>
        <Gimbal left x={value('yaw')} y={value('throttle')} label="Your left stick" />
        <Gimbal x={value('roll')} y={value('pitch')} label="Your right stick" />
      </div>
      {name && missing && (
        <div className={styles.ask}>
          <p><b>{ASKS.indexOf(missing) + 1} of 4.</b> {missing.ask}</p>
          <button type="button" onClick={() => setArmed(axes)} disabled={Boolean(armed)}>{armed ? 'Now push the stick' : 'Ready'}</button>
        </div>
      )}
      {name && !missing && (
        <div className={styles.ask}>
          <p><b>All four work.</b> Move the sticks: the dots above must follow your thumbs. Your radio is ready for the simulator.</p>
          <button type="button" onClick={() => setMap({})}>Test again</button>
        </div>
      )}
    </div>
  )
}
