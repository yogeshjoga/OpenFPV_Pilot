import { useCallback, useRef, useState } from 'react'
import { Options, Story } from '@components/lesson/Scene.jsx'
import { useFrame } from '../FpvPiloting/useFrame.js'
import Scene3D from '../DroneHardware/widgets/Scene3D.jsx'
import { HOVER, HOVERING, fly } from './flight.js'
import { createSticks } from './scenes.js'
import Motors from './Motors.jsx'
import styles from './HowItWorks.module.css'

const SLOW = 0.35 // the demonstration runs slower than life, so the motors can be followed
const MOVES = [
  {
    id: 'throttle', name: 'Throttle: up and down', title: 'Left stick, up and down: throttle',
    say: 'All four motors speed up together and the drone climbs. Slow them down together and it sinks. In the middle of the stick, this drone holds its height.',
    why: 'More motor speed throws more air down, and the air pushes the drone up. It is the only stick that changes the power of all four motors at the same time.',
    life: 'Like the accelerator of a scooter, only it moves you up and not forward.',
    options: [['up', 'Stick up'], ['mid', 'Middle'], ['down', 'Stick down']],
    stick: (v) => ({ throttle: HOVER + 0.09 * v }),
  },
  {
    id: 'yaw', name: 'Yaw: turn on the spot', title: 'Left stick, sideways: yaw',
    say: 'The drone turns on the spot, like you turning your head to look around. It does not climb and does not move away.',
    why: 'A spinning propeller also twists the drone the other way. Two motors on one diagonal speed up and the other two slow down. The twists no longer cancel, so the body turns.',
    life: 'Sit on an office chair and swing your arms to the left. The chair turns to the right.',
    options: [['up', 'Turn right'], ['mid', 'Middle'], ['down', 'Turn left']],
    stick: (v) => ({ yaw: v }),
  },
  {
    id: 'pitch', name: 'Pitch: forward and back', title: 'Right stick, up and down: pitch',
    say: 'Push the stick away from you. The rear motors speed up for a moment, the nose goes down, and the drone moves forward.',
    why: 'A leaning drone throws its air down and a little backwards. That backward push is what moves it forward. Once it leans, all four motors work equally again.',
    life: 'You do the same when you run: you lean forward first.',
    options: [['up', 'Forward'], ['mid', 'Middle'], ['down', 'Backward']],
    stick: (v) => ({ pitch: v }),
  },
  {
    id: 'roll', name: 'Roll: left and right', title: 'Right stick, sideways: roll',
    say: 'Push the stick to the right. The left motors speed up for a moment, the drone leans right and slides to the right.',
    why: 'It is the same trick as pitch, turned sideways. Lean first, then move.',
    life: 'Like leaning into a corner on a bicycle.',
    options: [['up', 'Right'], ['mid', 'Middle'], ['down', 'Left']],
    stick: (v) => ({ roll: v }),
  },
]
const HOLD = { up: 1, mid: 0, down: -1 }
// by itself the stick goes one way, back, the other way, back
const LOOP = [[1.1, 1], [2.4, 0], [3.5, -1], [4.8, 0]]

export default function Sticks() {
  const [now, setNow] = useState(0)
  const [held, setHeld] = useState('auto')
  const [motors, setMotors] = useState(HOVERING.motors)
  const live = useRef({ drone: HOVERING, sticks: { throttle: HOVER, yaw: 0, pitch: 0, roll: 0 }, offset: { x: 0, y: 0, z: 0 } })
  const clock = useRef({ t: 0, shown: 0, value: 0 })
  const onStep = useCallback((i) => { setNow(i); setHeld('auto') }, [])

  useFrame((real) => {
    const dt = real * SLOW
    const c = clock.current
    c.t = (c.t + dt) % LOOP[3][0]
    const want = held === 'auto' ? LOOP.find(([end]) => c.t < end)[1] : HOLD[held]
    c.value += (want - c.value) * Math.min(1, dt * 16)
    const sticks = { throttle: HOVER, yaw: 0, pitch: 0, roll: 0, ...MOVES[now].stick(c.value) }
    const s = fly(live.current.drone, sticks, dt)
    // the drone is always led back to the middle of the picture
    const back = 1 - Math.min(1, dt * 1.1)
    s.x *= back
    s.z *= back
    s.h = 1.5 + (s.h - 1.5) * back
    if (now !== 1) s.heading *= back
    live.current = { drone: s, sticks, offset: { x: 60 * Math.tanh(s.x), y: 55 * Math.tanh((s.h - 1.5) * 1.6), z: 75 * Math.tanh(s.z) } }
    c.shown += real
    if (c.shown > 0.08) { c.shown = 0; setMotors(s.motors) }
  })

  return (
    <Story
      onStep={onStep}
      steps={MOVES.map((m, i) => ({
        id: m.id,
        name: m.name,
        title: m.title,
        say: m.say,
        body: (
          <>
            <Options label="Move the stick" value={i === now ? held : 'auto'} onChange={(id) => { setNow(i); setHeld(id) }} options={[{ id: 'auto', label: 'Show me' }, ...m.options.map(([id, label]) => ({ id, label }))]} />
            <p className={styles.life}><b>In real life:</b> {m.life}</p>
          </>
        ),
        moreLabel: 'Why does this happen?',
        more: <p>{m.why}</p>,
      }))}
      picture={(
        <div className={styles.view}>
          <Scene3D create={createSticks} stateRef={live} view={[-560, 270, 0]} target={[-30, 45, 0]} floorY={-70} minDistance={260} maxDistance={900} label="A radio with moving sticks, and the drone in front of it doing what the sticks say" />
          <div className={styles.motorCard}><b>Motor power, %</b><Motors motors={motors} /></div>
          <p className={styles.slow}>Slow motion</p>
        </div>
      )}
    />
  )
}
