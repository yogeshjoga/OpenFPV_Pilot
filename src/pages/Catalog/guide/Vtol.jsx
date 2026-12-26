import { useState } from 'react'
import { Options, Scene } from '@components/lesson/Scene.jsx'
import { Choices, PlayButton, Readout, Slider } from '../../DroneHardware/parts.jsx'
import Scene3D from '../../DroneHardware/widgets/Scene3D.jsx'
import { useClock, useLive } from '../../DroneHardware/labHelpers.js'
import { CRUISE_SPEED, LIFT_MOTOR, VTOL_LOOP, VTOL_PHASES, cruiseWatts, vtolAt, vtolPlan } from '@data/partGuide'
import { Shot, Table, Verdict, Wide } from './bits.jsx'
import { createVtol } from './vtolScene.js'
import styles from './Guide.module.css'

const WEIGHT = 7.5
const HOVER = vtolPlan({ empty: WEIGHT, cargo: 0, prop: 18 }).hover

function Flight() {
  const clock = useClock()
  const [from, setFrom] = useState(0)
  const t = (((clock.t + from) % VTOL_LOOP) + VTOL_LOOP) % VTOL_LOOP
  const now = vtolAt(t)
  const phase = VTOL_PHASES.find((p) => p.id === now.phase)
  const live = useLive({ t, paused: !clock.playing })
  const watts = now.lift ** 1.5 * HOVER + now.push * cruiseWatts(WEIGHT)
  const jump = (id) => setFrom(VTOL_PHASES.find((p) => p.id === id).from + 1.6 - clock.t)
  return (
    <div className={styles.flight}>
      <Scene3D studio create={createVtol} stateRef={live} view={[250, 150, 290]} target={[0, 48, 0]} floorY={0} minDistance={160} maxDistance={900} label={`A VTOL with cargo. ${phase.name}: ${phase.say}`} />
      <div className={styles.pickRow}>
        <PlayButton clock={clock} />
        <Options label="Part of the flight" options={VTOL_PHASES.map((p) => ({ id: p.id, label: p.name }))} value={now.phase} onChange={jump} />
      </div>
      <Verdict><b>{phase.name}.</b> {phase.say}</Verdict>
      <Readout first={4} items={[
        { label: 'Lift motors carry', value: `${Math.round(now.lift * 100)}%` },
        { label: 'Wing carries', value: `${Math.round(now.wing * 100)}%` },
        { label: 'Speed', value: `${Math.round(now.speed * CRUISE_SPEED * 3.6)} km/h` },
        { label: 'Power', value: `${Math.round(watts / 10) * 10} W` },
      ]} />
      <ul className={styles.colours}>
        <li style={{ '--of': 'var(--art-orange)' }}>push of the lift motors</li>
        <li style={{ '--of': 'var(--art-air)' }}>lift of the wing</li>
        <li style={{ '--of': 'var(--art-green)' }}>push of the cruise motor</li>
      </ul>
    </div>
  )
}

const WORDS = {
  good: 'Enough. In a gust the autopilot still has power left to stay level.',
  warn: 'Tight. It hovers on a calm day. In wind the wing pushes it about and the motors run out of power.',
  bad: 'Too heavy. Do not take off. Take the larger propeller, stronger motors, or less weight.',
}

function Bars({ plan }) {
  const k = 300 / 18 // pixels for a kilogram
  const y = (kg) => 360 - kg * k
  const bar = (x, kg, cls) => <rect x={x} y={y(kg)} width="96" height={kg * k} rx="6" className={cls} />
  return (
    <svg viewBox="0 0 600 440" fontSize="21" className={styles.draw} role="img" aria-label={`The aircraft weighs ${plan.kg.toFixed(1)} kilograms and its four motors can lift ${plan.most.toFixed(1)} kilograms`}>
      <line x1="40" x2="560" y1="360" y2="360" className={styles.rule} />
      {bar(90, plan.kg, styles.battery)}
      {bar(252, plan.kg * 2, styles.goodSoft)}
      {bar(414, plan.most, styles[plan.verdict])}
      <line x1="60" x2="540" y1={y(plan.kg * 2)} y2={y(plan.kg * 2)} className={styles.limit} />
      {[[138, plan.kg, 'It weighs'], [300, plan.kg * 2, 'It should lift'], [462, plan.most, 'It can lift', true]].map(([x, kg, name, inside]) => (
        <g key={x}><text x={x} y={y(kg) + (inside ? 30 : -12)} textAnchor="middle" className={inside ? styles.onBar : undefined}>{kg.toFixed(1)} kg</text><text x={x} y="394" textAnchor="middle" className={styles.soft}>{name}</text></g>
      ))}
      <text x="300" y="430" textAnchor="middle" className={styles.soft}>all four lift motors at full power</text>
    </svg>
  )
}

function Plan() {
  const [cargo, setCargo] = useState(1)
  const [empty, setEmpty] = useState(6.5)
  const [prop, setProp] = useState(17)
  const p = vtolPlan({ empty, cargo, prop })
  return (
    <Scene
      name="Can it lift the cargo?"
      title="Can it lift 1 to 2 kg?"
      say="The four lift motors together should lift about twice the weight. Then hovering needs about 60% of the throttle, and the rest is there for wind."
      picture={<Bars plan={p} />}
      moreLabel="Where the numbers come from"
      more={(
        <>
          <p>The lift comes from the maker’s own test of a T-MOTOR MN5008 KV340 on 6S: {prop === 17 ? '3556 g with a 17×5.8' : '4215 g with an 18×6.1'} propeller at full power, for each motor. One motor weighs {LIFT_MOTOR.grams} g, and the maker recommends a {LIFT_MOTOR.esc} A ESC.</p>
          <p>The cruise power is an estimate: weight × speed ÷ glide, with a glide of 10, {CRUISE_SPEED} m/s, and half of the battery power reaching the air. The flight time counts a 355 Wh battery (6S, 16,000 mAh), used to 80%, and 3 minutes of hovering. A real aircraft must be measured.</p>
        </>
      )}
    >
      <div className={styles.controls}>
        <Slider label="Cargo" value={cargo} onChange={setCargo} min={0} max={2} step={0.1} format={(v) => `${v.toFixed(1)} kg`} />
        <Slider label="Aircraft with battery" value={empty} onChange={setEmpty} min={4.5} max={8} step={0.1} format={(v) => `${v.toFixed(1)} kg`} />
        <Choices label="Lift propeller" options={[{ id: 17, label: '17 inch' }, { id: 18, label: '18 inch' }]} value={prop} onChange={setProp} />
      </div>
      <Verdict tone={p.verdict}><b>{p.ratio.toFixed(1)} times its weight.</b> {WORDS[p.verdict]}</Verdict>
      <Readout first={4} items={[
        { label: 'Throttle to hover', value: `${Math.round(p.one.throttle)}%` },
        { label: 'Each lift motor', value: `${p.one.amps.toFixed(0)} A` },
        { label: 'Hovering costs', value: `${Math.round(p.hover / 10) * 10} W` },
        { label: 'Cruise costs', value: `${Math.round(p.cruise / 10) * 10} W` },
        { label: 'Only hovering', value: `${Math.round(p.onlyHoverMin)} min` },
        { label: 'With the wing', value: `${Math.round(p.cruiseMin)} min` },
        { label: 'Distance in cruise', value: `${Math.round(p.km)} km` },
      ]} />
    </Scene>
  )
}

export default function Vtol() {
  return (
    <>
      <Wide name="Watch one flight" title="Up like a drone, far like a plane"><Flight /></Wide>
      <Plan />
      <Scene
        name="The parts of a VTOL"
        title="Five motors, two jobs"
        say="Four motors only lift, for a few minutes. One motor only pushes, for an hour. So they are chosen for different things."
        picture={<Shot name="fly_vtol" alt="A VTOL aircraft with four lift motors, a pusher propeller and a cargo box" />}
        moreLabel="Why is the KV different?"
        more={<p>A lift motor turns 17 inches of blade, so it needs a low KV: 340 on 6S. A cruise motor turns about 13 inches and must keep up with the wind. A common plane motor with 880 KV is made for 4S. On 6S you need the same speed from more volts: 880 × 4 ÷ 6 = about 590 KV.</p>}
      />
      <Wide name="Design a cargo VTOL" title="Design it in this order" say="Every step uses the number from the step before. If the weight grows at the end, start again.">
        <Table
          label="Steps to design a cargo VTOL"
          head={['Step', 'Do this', 'For 1 kg of cargo']}
          rows={[
            ['1. Weight', 'Cargo + airframe + battery + motors. Add 10% for screws and wires', 'about 7.5 kg at take-off'],
            ['2. Lift motors', 'Weight × 2 ÷ 4 = push of one motor', '3.75 kg each: 5008 class, 340 KV, 17 to 18 inch on 6S'],
            ['3. Lift ESCs', 'Above the highest amps of the motor', '40 A for each motor, made for 6S'],
            ['4. Wing', 'Large enough to carry everything at cruise speed', 'about 2 m wide, about 19 m/s'],
            ['5. Cruise motor', 'Strong enough to climb on the wing', '35 to 45 A at full power, 12 to 13-inch propeller, 60 A ESC'],
            ['6. Battery', 'Two take-offs, two landings, the way, and 20% left', '6S 16,000 mAh or more, XT90 plug'],
            ['7. Autopilot', 'ArduPilot, PX4 or INAV, with GPS, compass and airspeed sensor', 'Set what happens when the radio is lost'],
            ['8. First tests', 'Hover low and without cargo. Then with sandbags. Then change over, high up', 'With an experienced pilot, and only where you may fly'],
          ]}
        />
      </Wide>
      <Wide title="Look out for">
        <Verdict tone="warn">Keep the space above and below the lift propellers free. Tilt the lift motors 1 to 2 degrees, so it can turn on the spot. Keep hovering short. A cargo aircraft of this size needs registration and permission in most countries, also in India.</Verdict>
      </Wide>
    </>
  )
}
