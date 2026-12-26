import { useState } from 'react'
import { COMMUTATION, commutationStep } from '../hardware.js'
import { Chapter, Choices, Lab, Readout, Slider } from '../parts.jsx'
import { useClock, useLive } from '../labHelpers.js'
import Scene3D from '../widgets/Scene3D.jsx'
import { MOTOR_STEPS, QUAD_STEPS, createMotorCad, createPropsCad, createQuadCad, motorInfoFor, quadInfoFor } from '../widgets/cadScenes.js'
import { Picked, StepBar } from './StepBar.jsx'
import { useSteps } from './useSteps.js'

// The real EgireRobotics parts, from the Fusion models in the hardware folder (see scripts/cad_to_glb.py).
const HINT = 'Drag to turn · scroll to zoom · click a part'
const KV = 1850
const VOLTS = 25.2 // a full 6S pack
const POLE_PAIRS = 7 // 14 magnets

const toggle = (set) => (name) => set((cur) => (name && cur !== name ? name : null))

function MotorBuildLab() {
  const steps = useSteps(MOTOR_STEPS.length)
  const [picked, setPicked] = useState(null)
  const live = useLive({ mode: 'build', step: steps.step, picked, onPick: toggle(setPicked) })
  return (
    <Lab
      title="Build our 2207 motor, one part at a time"
      idea={<>This is not a drawing. It is the <b>EgireRobotics 2207</b> brushless motor exactly as we designed it in Fusion 360: every part, at its true size, in millimetres. A drone motor is only a handful of parts. The <b>stator</b> with its copper coils stays still, and the <b>bell</b> with its magnets spins around the outside. Build it step by step and you will know every part by the end.</>}
      figure={<Scene3D create={createMotorCad} stateRef={live} view={[110, 95, 170]} target={[0, 40, 0]} floorY={0} minDistance={35} maxDistance={600} hint={HINT} label={`The EgireRobotics 2207 motor. ${MOTOR_STEPS[steps.step].title}`} />}
      caption="The real CAD model, 32 pieces. The part being fitted glows orange; a part you click glows blue."
      controls={(
        <>
          <StepBar steps={steps} list={MOTOR_STEPS} />
          <Picked name={picked} info={picked && motorInfoFor(picked)} onClear={() => setPicked(null)} />
        </>
      )}
      notice={[
        <>The number 2207 is the stator: 22 mm across and 07 mm tall. A wider stator gives more grip (torque); a taller one gives more power.</>,
        <>Only the stator and base stay still. Everything above the bearings, including the shaft and the prop nut, spins.</>,
        <>Turn the model upside down to see the C-clip and the four mounting screws.</>,
      ]}
    />
  )
}

function MotorSpinLab() {
  const clock = useClock()
  const [speed, setSpeed] = useState(0.05)
  const [inside, setInside] = useState('see')
  const [picked, setPicked] = useState(null)
  const angle = (clock.t * speed * 2 * Math.PI) % (2 * Math.PI)
  const step = commutationStep((angle * POLE_PAIRS * 180) / Math.PI)
  const { from, to } = COMMUTATION[step]
  const live = useLive({ mode: 'spin', angle, seeInside: inside === 'see', picked, onPick: toggle(setPicked) })
  const rpm = KV * VOLTS
  return (
    <Lab
      title="Why it spins: 12 coils, 14 magnets"
      clock={clock}
      idea={<>The ESC sends current through two of the three wires at a time. The coils on those two phases become magnets for a moment (<b style={{ color: 'var(--color-phase-in)' }}>orange</b> pushes in, <b style={{ color: 'var(--color-phase-out)' }}>blue</b> out) and pull the nearest magnets in the bell round. Then the ESC moves on to the next pair. With <b>14 magnets</b>, the pattern has to go round <b>7 times</b> for every single turn of the bell, which is why the ESC switches so fast.</>}
      figure={<Scene3D create={createMotorCad} stateRef={live} view={[55, 130, 90]} target={[0, 50, 0]} floorY={0} minDistance={35} maxDistance={500} hint={HINT} label={`The 2207 motor spinning slowly. Current flows in phase ${from} and out of phase ${to}.`} />}
      caption="Our motor, slowed right down. The magnets are coloured by pole (red north, blue south) and the coils light up as the ESC drives them."
      controls={(
        <>
          <Slider label="Speed (slowed down)" value={speed} min={0.01} max={0.3} step={0.01} onChange={setSpeed} format={(v) => `${v.toFixed(2)} turns/s`} />
          <Choices label="The bell" value={inside} onChange={setInside} options={[{ id: 'see', label: 'See through it' }, { id: 'solid', label: 'Solid' }]} />
          <Readout items={[
            { label: 'ESC step', value: `${step + 1} of 6` },
            { label: 'Current', value: `${from} → ${to}`, tone: 'good' },
            { label: 'Steps per turn', value: `${6 * POLE_PAIRS}` },
          ]} />
          <Readout items={[
            { label: `Real speed on 6S (${KV} KV)`, value: `${Math.round(rpm).toLocaleString()} rpm` },
            { label: 'ESC steps a second', value: `${Math.round((rpm / 60) * 6 * POLE_PAIRS).toLocaleString()}` },
          ]} />
          <Picked name={picked} info={picked && motorInfoFor(picked)} onClear={() => setPicked(null)} />
        </>
      )}
      notice={[
        <>Watch the coils: the lit pair jumps on 42 times in one turn of the bell. At full speed that is over 30,000 times a second.</>,
        <>KV means turns a minute for each volt with no propeller: 1850 × 25.2 V ≈ 46,600 rpm. A propeller pulls that down a lot.</>,
        <>Swap any two phase wires and the order of the steps runs backwards, so the motor spins the other way.</>,
      ]}
    />
  )
}

function QuadBuildLab() {
  const steps = useSteps(QUAD_STEPS.length)
  const [picked, setPicked] = useState(null)
  const [armed, setArmed] = useState('off')
  const [throttle, setThrottle] = useState(0.3)
  const done = steps.step === QUAD_STEPS.length - 1
  const live = useLive({ step: steps.step, armed: armed === 'on', throttle, picked, onPick: toggle(setPicked) })
  return (
    <Lab
      title="Build a 5-inch quad from our CAD model"
      idea={<>This quad is built from <b>our own designs</b>: the 240 mm carbon frame, four EgireRobotics 2207 motors, our 5143 props, the <b>ER60</b> 4-in-1 ESC and the <b>ER-H7</b> flight controller, each from its real CAD or KiCad file. Every FPV quad is built in the same order: frame, motors, the electronics <b>stack</b>, receiver, camera, top plate, antenna, props and last of all the battery. Build it, then spin the props.</>}
      figure={<Scene3D create={createQuadCad} stateRef={live} view={[230, 210, 300]} target={[0, 40, 0]} floorY={0} minDistance={90} maxDistance={900} hint={HINT} label={`The 5-inch quad. ${QUAD_STEPS[steps.step].title}`} />}
      caption="The motors, props, ESC, flight controller and frame are our own design files. The camera, receiver, video transmitter, antenna and battery are typical parts, modelled to real sizes. Parts being fitted glow orange; a part you click glows blue."
      controls={(
        <>
          <StepBar steps={steps} list={QUAD_STEPS} />
          {done && (
            <>
              <Choices label="Props" value={armed} onChange={setArmed} options={[{ id: 'off', label: 'Still' }, { id: 'on', label: 'Spin them' }]} />
              {armed === 'on' && <Slider label="Throttle" value={throttle} min={0} max={1} step={0.05} onChange={setThrottle} format={(v) => `${Math.round(v * 100)} %`} />}
            </>
          )}
          <Picked name={picked} info={picked && quadInfoFor(picked)} onClear={() => setPicked(null)} />
        </>
      )}
      notice={[
        <>Diagonal motors spin the same way. If all four spun one way, the whole quad would twist round the other way.</>,
        <>The battery goes on last and comes off first. Never work on a quad with the battery plugged in.</>,
        <>Click the grommets in the stack: soft rubber is what keeps vibration away from the gyro (chapter 2).</>,
      ]}
    />
  )
}

function PropsLab() {
  const [speed, setSpeed] = useState(0.3)
  const [air, setAir] = useState('on')
  const [picked, setPicked] = useState(null)
  const live = useLive({ speed, air: air === 'on', picked, onPick: toggle(setPicked) })
  const rpm = 30000
  const pitchSpeed = (4.3 * 0.0254 * rpm) / 60 // metres a second
  return (
    <Lab
      title="Our 5143 props: one CW, one CCW"
      idea={<>A prop is called by two numbers. Ours is a <b>5143</b>: <b>5.1 inches</b> across, and a pitch of <b>4.3 inches</b>, the distance it would screw forward in one turn if air were solid. The CW and CCW props are exact mirror images. Spinning opposite ways, <b>both push air down</b>, and their twisting forces cancel.</>}
      figure={<Scene3D create={createPropsCad} stateRef={live} view={[0, 250, 330]} target={[0, 30, 0]} floorY={0} minDistance={80} maxDistance={700} hint={HINT} label="The CW and CCW 5143 propellers from our CAD model, spinning opposite ways and pushing air down" />}
      caption="Both props from our Fusion models, slowed right down. The blue dots are air being pushed down through each prop."
      controls={(
        <>
          <Slider label="Speed (slowed down)" value={speed} min={0} max={1.5} step={0.05} onChange={setSpeed} format={(v) => `${v.toFixed(2)} turns/s`} />
          <Choices label="Air" value={air} onChange={setAir} options={[{ id: 'on', label: 'Show' }, { id: 'off', label: 'Hide' }]} />
          <Readout items={[
            { label: 'Diameter', value: '5.1 in (130 mm)' },
            { label: 'Pitch', value: '4.3 in (109 mm)' },
            { label: 'Weight', value: '3.2 g' },
          ]} />
          <Readout items={[
            { label: `Pitch speed at ${rpm.toLocaleString()} rpm`, value: `${Math.round(pitchSpeed * 3.6)} km/h` },
          ]} />
          <Picked name={picked} info={picked && `${picked}: polycarbonate, 3.2 g, three blades.`} onClear={() => setPicked(null)} />
        </>
      )}
      notice={[
        <>Pitch speed is the most the prop could push the quad forward: pitch × rpm. Real top speed is lower because air slips.</>,
        <>Higher pitch: more top speed but more current. Lower pitch: quicker response and longer flights.</>,
        <>Put a CW prop on a CCW motor and it pushes air up: the quad flips over on take-off. Check the arrows on the blades.</>,
      ]}
    />
  )
}

export default function RealParts() {
  return (
    <Chapter
      id="real-parts"
      kicker="Chapter 4 · Real parts"
      title="Our own motor, props and quad, straight from CAD"
      lead="Everything so far was drawn to explain an idea. These are the real parts EgireRobotics designed in Fusion 360, at their true size. Take them apart, build them again and watch them work."
    >
      <MotorBuildLab />
      <MotorSpinLab />
      <PropsLab />
      <QuadBuildLab />
    </Chapter>
  )
}
