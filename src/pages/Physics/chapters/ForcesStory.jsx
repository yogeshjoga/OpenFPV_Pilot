// The opening of chapter 1: one hovering drone that stays beside the text and does what each step is about.
import { useState } from 'react'
import { Missions, Options, Story, Toggles } from '@components/lesson/Scene.jsx'
import { PlayButton, Readout, Slider } from '../../DroneHardware/parts.jsx'
import { useClock, useLive } from '../../DroneHardware/labHelpers.js'
import Scene3D from '../../DroneHardware/widgets/Scene3D.jsx'
import Formula from '../Formula.jsx'
import FlowLegend from '../FlowLegend.jsx'
import { createForces } from '../scenes.js'
import { discArea, hoverThrottle, inducedVelocity, weight } from '../physics.js'
import styles from './ForcesStory.module.css'

const PUSH = { less: 0.6, same: 1, more: 1.4 }
const PUSH_SAYS = {
  less: 'The weight wins and the drone sinks. So it needs more than this.',
  same: 'Exactly. Push and weight cancel out, so nothing changes and the drone hangs still. That is a hover.',
  more: 'Too much. The push wins, so the drone climbs and keeps speeding up. A hover needs less.',
}

const BASE = 180 // frame and electronics, grams
const PARTS = [
  { id: 'motor', label: '4 motors', g: 130 },
  { id: 'prop', label: '4 propellers', g: 16 },
  { id: 'battery', label: 'Battery', g: 210 },
  { id: 'cargo', label: 'Action camera', g: 150 },
]
const EVERYTHING = ['motor', 'prop', 'battery', 'video']

const BUILDS = [
  { id: 'camera', label: 'Loaded camera drone', twr: 2, says: 'Hovering already takes most of the stick. Little is left for a gust of wind.' },
  { id: 'freestyle', label: 'Freestyle drone', twr: 6, says: 'It hovers below the middle and keeps plenty of push in reserve.' },
  { id: 'racer', label: 'Racing drone', twr: 12, says: 'It hovers with a touch of stick. That is why a racer feels so jumpy to a beginner.' },
]

// the throttle stick of the radio, over the corner of the 3D view
function Stick({ value }) {
  return (
    <div className={styles.stick} role="img" aria-label={`Throttle stick at ${Math.round(value)} percent`}>
      <span className={styles.slot}><i style={{ bottom: `${value}%` }} /></span>
      <p>Throttle<b>{Math.round(value)} %</b></p>
    </div>
  )
}

export default function ForcesStory() {
  const clock = useClock()
  const [step, setStep] = useState(0)
  const [pick, setPick] = useState(null)
  const [massG, setMassG] = useState(700)
  const [twr, setTwr] = useState(6)
  const [throttle, setThrottle] = useState(25)
  const [on, setOn] = useState(['motor'])
  const [kind, setKind] = useState('camera')

  // 2. the tug of war: thrust grows with the square of motor speed, and motor speed follows the throttle
  const W = weight(massG / 1000)
  const thrust = twr * W * (throttle / 100) ** 2
  const accel = (thrust - W) / (massG / 1000)
  const viEach = inducedVelocity(thrust / 4, 1.225, discArea(0.127)) // the air speed through each propeller
  const verdict = Math.abs(thrust - W) < 0.03 * W ? 'Hovering' : accel > 0 ? 'Climbing' : 'Falling'
  // 3. the parts
  const grams = BASE + PARTS.reduce((sum, p) => sum + (on.includes(p.id) ? p.g : 0), 0)
  const newtons = weight(grams / 1000)
  // 4. the build
  const build = BUILDS.find((b) => b.id === kind)

  const W700 = weight(0.7)
  const push = PUSH[pick] ?? 1
  const still = { thrustN: W700, weightN: W700, climb: 0, home: true, fullN: W700 * 1.4, parts: EVERYTHING }
  const shown = [
    { ...still, thrustN: W700 * push, climb: 9.81 * (push - 1), home: push === 1, secret: !pick },
    { ...still, thrustN: thrust, weightN: W, climb: accel, home: false, fullN: undefined },
    { ...still, thrustN: 0, weightN: newtons, climb: -9.81, home: false, fullN: weight(0.7), parts: [...on, 'video'], cargo: on.includes('cargo') },
    still,
  ][step]
  const state = useLive({ tagWidth: 210, tiltDeg: 0, dragN: 0, airspeed: 0, floorDrop: 288, ...shown, rate: step === 2 ? 0 : 20 + 45 * Math.sqrt(shown.thrustN / W700), paused: !clock.playing })
  const stick = step === 1 ? throttle : step === 3 ? hoverThrottle(build.twr) * 100 : null

  const steps = [
    {
      id: 'guess',
      name: 'Take a guess',
      title: 'How hard must the propellers push to hover?',
      say: pick ? PUSH_SAYS[pick] : 'This drone weighs 700 g. Take a guess and watch what happens.',
      body: (
        <Options
          label="How hard must the propellers push?"
          value={pick}
          onChange={setPick}
          answer="same"
          options={[{ id: 'less', label: 'Less than 700 g' }, { id: 'same', label: 'Exactly 700 g' }, { id: 'more', label: 'More than 700 g' }]}
        />
      ),
    },
    {
      id: 'tug',
      name: 'Four forces, one drone',
      title: 'Now you hold the throttle',
      say: <>A hovering drone is in a tug of war. <b>Weight</b> pulls it down, and the four propellers push it up with <b>thrust</b>. When the two are equal, it hovers.</>,
      body: (
        <>
          <Slider label="Throttle" value={throttle} min={0} max={100} step={1} onChange={setThrottle} format={(v) => `${v} %`} />
          <Slider label="Motor power: full-throttle thrust ÷ weight" value={twr} min={2} max={12} step={0.5} onChange={setTwr} format={(v) => `${v.toFixed(1)} : 1`} />
          <Slider label="Drone mass" value={massG} min={300} max={1500} step={50} onChange={setMassG} format={(v) => `${v} g`} />
          <Missions missions={[
            { text: 'The drone is sinking. Use the throttle to make it hover.', done: verdict === 'Hovering', after: 'The green and red arrows are now the same length. Push equals weight.' },
            { text: 'Now climb gently: between +1 and +3 m/s².', done: accel >= 1 && accel <= 3, after: 'Only the spare push moves the drone. Spare push ÷ mass is its acceleration.' },
            { text: 'Make it hover with the throttle below 35 %.', done: verdict === 'Hovering' && throttle < 35, after: 'Stronger motors, or a lighter drone, hover lower on the stick and keep more in reserve.' },
          ]} />
          <Readout items={[
            { label: 'Weight', value: `${W.toFixed(1)} N` },
            { label: 'Thrust', value: `${thrust.toFixed(1)} N` },
            { label: verdict, value: `${accel >= 0 ? '+' : ''}${accel.toFixed(1)} m/s²`, tone: verdict === 'Hovering' ? 'good' : 'warn' },
            { label: 'Throttle to hover', value: `${(hoverThrottle(twr) * 100).toFixed(0)} %`, tone: 'good' },
            { label: 'Air speed through each propeller', value: `${viEach.toFixed(1)} m/s` },
            { label: 'Speed of the stream below', value: `${(2 * viEach).toFixed(1)} m/s` },
          ]} />
        </>
      ),
      more: (
        <>
          <p>Weight pulls the drone down with the force W = m × g. A little more thrust than that and it climbs; a little less and it falls. The size of the push needed is set by the drone&apos;s weight, which is why a heavier battery asks for more throttle just to stay in the air.</p>
          <p>Look at where the thrust comes from: each propeller throws a stream of air downward. The coloured lines are that air, blue when slow and red when fast. More throttle, faster and redder air, and more thrust.</p>
          <p>Raise the motor power ratio (a lighter frame or stronger motors) and the hover throttle falls, so the stick feels more sensitive near the middle. Net force ÷ mass is the acceleration, from Newton&apos;s second law: F = m a.</p>
        </>
      ),
    },
    {
      id: 'weigh',
      name: 'Weigh your drone',
      title: 'Every gram has to be held up',
      say: 'It has landed. Put parts on it and watch the red arrow grow. The number in newtons (N) is the push you need just to hover.',
      body: (
        <>
          <Toggles label="Parts on the drone" options={PARTS.map((p) => ({ id: p.id, label: p.label, note: `${p.g} g` }))} value={on} onToggle={(id) => setOn((now) => (now.includes(id) ? now.filter((p) => p !== id) : [...now, id]))} />
          <p className={styles.sum}>{grams} g <span>× gravity =</span> <b>{newtons.toFixed(1)} N</b></p>
          <p className={styles.small}>The frame and electronics are {BASE} g of this.</p>
        </>
      ),
      moreLabel: 'Show the formula',
      more: (
        <Formula
          name="Weight and the force law"
          expr={<>W = m × g <br /> F = m × a</>}
          symbols={[['W', 'weight, in newtons (N)'], ['m', 'mass, in kilograms (kg)'], ['g', 'gravity, 9.81 m/s²'], ['a', 'acceleration, m/s²']]}
          note="A 700 g drone weighs 0.7 × 9.81 = 6.9 N. To hover, the four propellers must push up with a total of 6.9 N."
        />
      ),
    },
    {
      id: 'stick',
      name: 'Where the stick sits',
      title: 'Stronger motors hover with less stick',
      say: <>At full throttle this drone pushes <b>{build.twr} times</b> its own weight. {build.says}</>,
      body: <Options label="Which drone?" value={kind} onChange={setKind} options={BUILDS.map((b) => ({ id: b.id, label: b.label, note: `${b.twr} : 1` }))} />,
      moreLabel: 'Show the formula',
      more: (
        <Formula
          name="Thrust to weight and hover throttle"
          expr={<>TWR = T<sub>max</sub> ÷ W <br /> throttle<sub>hover</sub> ≈ √(1 ÷ TWR)</>}
          symbols={[['TWR', 'thrust-to-weight ratio'], ['T', 'total thrust, newtons']]}
          note="Thrust grows with the square of motor speed, so a drone with a TWR of 4 hovers at about half throttle (√¼ = 0.5)."
        />
      ),
    },
  ]

  return (
    <Story
      steps={steps}
      onStep={setStep}
      picture={(
        <div className={styles.view}>
          <Scene3D create={createForces} stateRef={state} view={[260, 110, 660]} target={[0, -30, 0]} floorY={-300} minDistance={250} maxDistance={1000} label="A hovering drone with arrows showing thrust going up and weight going down, and the air each propeller throws down drawn as coloured streamlines" />
          {stick !== null && <Stick value={stick} />}
          <div className={styles.foot}>
            {step === 1 && <FlowLegend mode="speed" speedMax={2.1 * viEach} />}
            <PlayButton clock={clock} />
          </div>
        </div>
      )}
    />
  )
}
