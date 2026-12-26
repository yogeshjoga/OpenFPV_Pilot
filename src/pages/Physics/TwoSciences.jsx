// The opening of the lesson: one flying drone, looked at as physics (the forces) or as aerodynamics (the air), and what each of the two
// explains, with a way straight to it.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ART } from '@config/academy'
import { Options } from '@components/lesson/Scene.jsx'
import { Shown } from '@components/lesson/Topics.jsx'
import { topicId } from '@components/lesson/slug.js'
import { PlayButton } from '../DroneHardware/parts.jsx'
import { useClock, useLive } from '../DroneHardware/labHelpers.js'
import Scene3D from '../DroneHardware/widgets/Scene3D.jsx'
import FlowLegend from './FlowLegend.jsx'
import { createForces } from './scenes.js'
import { discArea, dragForce, inducedVelocity, speedForTilt, thrustForTilt, weight } from './physics.js'
import { small } from '@lib/img'
import styles from './TwoSciences.module.css'

const LOOKS = [
  { id: 'physics', label: 'Physics', note: 'the forces', says: <><b>Physics</b> asks how the drone moves. Gravity pulls it down with its <b>weight</b>. The propellers push along their <b>thrust</b>. The air pushes back with <b>drag</b>. Add the three arrows and you know what the drone will do next.</> },
  { id: 'air', label: 'Aerodynamics', note: 'the air', says: <><b>Aerodynamics</b> asks where those pushes come from. Each blade bends the air downward, so the air pushes the blade up. The coloured lines are that air: blue is slow, red is fast.</> },
  { id: 'both', label: 'Both together', note: 'the real flight', says: <>This is steady flight at 60 km/h. The <b>air</b> makes the forces, and the <b>forces</b> move the drone. Learn both and you can explain everything a drone does.</> },
]

const SIDES = [
  {
    id: 'physics',
    title: 'Physics of the drone',
    lead: 'Forces, weight, turning and energy.',
    topics: [
      { art: 'four_forces', ask: 'Why does it hang in the air?', name: 'Weight and thrust', to: ['forces', 'Four forces, one drone'] },
      { art: 'torque_yaw', ask: 'How does it steer without a rudder?', name: 'Torque: roll, pitch and yaw', to: ['rotation', 'Roll, pitch and yaw from four motors'] },
      { art: 'ev_tray', ask: 'Why does the place of the battery matter?', name: 'Balance and inertia', to: ['rotation', 'Frame design: balance and the moment of inertia'] },
      { art: 'ev_backpack', ask: 'Why does twice the battery not fly twice as long?', name: 'Power and energy', to: ['air', 'Power, battery and flight time'] },
    ],
  },
  {
    id: 'air',
    title: 'Aerodynamics of the drone',
    lead: 'What the air does to it, and what it does to the air.',
    topics: [
      { art: 'motor_push', ask: 'Where does the push come from?', name: 'The propeller and its stream', to: ['forces', 'How a propeller makes thrust'] },
      { art: 'blade_section', ask: 'How can a thin blade lift a drone?', name: 'Lift, pressure and the stall', to: ['wings', 'Wings and blades: lift, drag and the stall'] },
      { art: 'ev_lean', ask: 'What stops it from going faster?', name: 'Tilt, drag and top speed', to: ['wings', 'Flying forward: tilt, drag and top speed'] },
      { art: 'ground_effect', ask: 'Why does it float near the floor and shake in a drop?', name: 'Ground effect and prop wash', to: ['air', 'Ground effect: why landing feels soft'] },
    ],
  },
]

// a 700 g freestyle drone in steady flight at about 60 km/h
const MASS = 0.7
const TILT = 22
const CDA = 0.016
const SPEED = speedForTilt({ massKg: MASS, tiltDeg: TILT, rho: 1.225, cdA: CDA })
const THRUST = thrustForTilt(MASS, TILT)
const VI = inducedVelocity(THRUST / 4, 1.225, discArea(0.127))

export default function TwoSciences() {
  const clock = useClock()
  const [look, setLook] = useState('both')
  const state = useLive({ tiltDeg: TILT, thrustN: THRUST, weightN: weight(MASS), dragN: dragForce({ rho: 1.225, speed: SPEED, cdA: CDA }), airspeed: SPEED, rate: 55, view: look, paused: !clock.playing })
  return (
    <section className={styles.opening} aria-labelledby="two-sciences">
      <div className={styles.look}>
        <div className={styles.words}>
          <h2 id="two-sciences">Two sciences fly one drone</h2>
          <Options label="Look at the drone as" value={look} onChange={setLook} options={LOOKS} />
          <p className={styles.say} aria-live="polite">{LOOKS.find((l) => l.id === look).says}</p>
        </div>
        <Shown className={styles.picture}>
          <Scene3D create={createForces} stateRef={state} view={[190, 120, 760]} target={[-20, -20, 0]} floorY={-300} minDistance={250} maxDistance={1000} label="A drone in forward flight, with arrows for thrust, weight and drag and the air from its propellers drawn as coloured lines" />
          <div className={styles.under}>
            {look !== 'physics' && <FlowLegend mode="speed" speedMax={2.1 * VI + SPEED} />}
            <PlayButton clock={clock} />
          </div>
        </Shown>
      </div>
      <div className={styles.sides}>
        {SIDES.map((side) => (
          <div key={side.id} className={styles.side} data-side={side.id}>
            <h3>{side.title}</h3>
            <p>{side.lead}</p>
            <ul>
              {side.topics.map((t) => (
                <li key={t.name}>
                  <Link to={`#${topicId(...t.to)}`}>
                    <img {...small(ART(t.art), 288)} alt="" loading="lazy" />
                    <span><b>{t.ask}</b>{t.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
