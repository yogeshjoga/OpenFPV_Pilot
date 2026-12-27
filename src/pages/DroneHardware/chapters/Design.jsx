import { useState } from 'react'
import { Chapter, Choices, Lab, Readout } from '../parts.jsx'
import { useLive } from '../labHelpers.js'
import Scene3D from '../widgets/Scene3D.jsx'
import { QUAD_STEPS, createQuadCad, motorInfoFor, quadInfoFor } from '../widgets/cadScenes.js'
import {
  ESC_STEPS, FC_STEPS, FRAME_STEPS, MOTOR_DESIGN_STEPS, PROP_STEPS, PROP_TABLE, PROP_THRUST,
  boardInfo, createEscDesign, createFcDesign, createMotorDesign, createPropDesign,
} from '../widgets/designScenes.js'
import { Picked, StepBar } from './StepBar.jsx'
import { useSteps } from './useSteps.js'
import styles from './RealParts.module.css'

// How each of our parts was designed, step by step, on its real CAD or KiCad model.
const HINT = 'Drag to turn · scroll to zoom · click a part'
const PLAY = { play: 'Walk me through it', again: 'Start again' }

function usePick() {
  const [picked, setPicked] = useState(null)
  const [data, setData] = useState(null)
  const onPick = (name, d) => {
    setPicked((cur) => (name && cur !== name ? name : null))
    setData(d || null)
  }
  return { picked, data, onPick, clear: () => setPicked(null) }
}

// a small chart for the prop: chord or blade angle along the blade, or thrust against rpm
const CHARTS = {
  chord: { label: 'Chord (blade width) along the blade', x: 'radius, mm', y: 'mm', pts: PROP_TABLE.map(([r, c]) => [r, c]), xMax: 65, yMax: 16, mark: [25, 15.2] },
  beta: { label: 'Blade angle along the blade', x: 'radius, mm', y: 'degrees', pts: PROP_TABLE.map(([r, , b]) => [r, b]), xMax: 65, yMax: 35, mark: [48.6, 19.7] },
  thrust: { label: 'Thrust per prop (BEM estimate)', x: 'thousand rpm', y: 'grams', pts: PROP_THRUST, xMax: 35, yMax: 2600, mark: [30, 1954], left: true },
}
function PropChart({ kind }) {
  const c = CHARTS[kind]
  if (!c) return null
  const W = 300
  const H = 132
  const L = 34
  const B = 22
  const T = 20 // room above the highest point for its label
  const sx = (v) => L + (v / c.xMax) * (W - L - 8)
  const sy = (v) => H - B - (v / c.yMax) * (H - B - T)
  const line = c.pts.map(([a, b]) => `${sx(a).toFixed(1)},${sy(b).toFixed(1)}`).join(' ')
  return (
    <figure className={styles.chart}>
      <figcaption>{c.label}, in {c.y}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={c.label}>
        <line x1={L} y1={H - B} x2={W - 4} y2={H - B} className={styles.axis} />
        <line x1={L} y1={T - 4} x2={L} y2={H - B} className={styles.axis} />
        <polyline points={line} className={styles.curve} />
        <circle cx={sx(c.mark[0])} cy={sy(c.mark[1])} r="4" className={styles.mark} />
        <text x={sx(c.mark[0]) + (c.left ? -6 : 6)} y={sy(c.mark[1]) - 6} textAnchor={c.left ? 'end' : 'start'} className={styles.tick}>{c.mark[1]}</text>
        <text x={W - 4} y={H - 6} textAnchor="end" className={styles.tick}>{c.x}</text>
        <text x={L - 4} y={H - B + 4} textAnchor="end" className={styles.tick}>0</text>
        <text x={L - 4} y={sy(c.yMax) + 4} textAnchor="end" className={styles.tick}>{c.yMax}</text>
      </svg>
    </figure>
  )
}

function PropDesignLab() {
  const steps = useSteps(PROP_STEPS.length, 4500)
  const pick = usePick()
  const now = PROP_STEPS[steps.step]
  const live = useLive({ focus: now.focus, ring: now.ring, spin: 0.06, picked: pick.picked, onPick: pick.onPick })
  return (
    <Lab
      title="How we designed the 5143 prop"
      idea={<>Our prop was not copied: it was <b>calculated</b>, then generated in Fusion 360 from a table of numbers. The design runs from the quad it must fly, to diameter and pitch, to the shape of the blade, and is then checked with blade element momentum theory. All the numbers here are from our <b>Prop Design Handbook</b>.</>}
      figure={<Scene3D create={createPropDesign} stateRef={live} view={[60, 120, 150]} target={[0, 30, 0]} floorY={0} minDistance={50} maxDistance={500} hint={HINT} label={`Our 5143 prop. ${now.title}`} />}
      caption="The real CW 5143 blade from our Fusion model, turning slowly. The blue ring marks the radius the step is about."
      controls={(
        <>
          <StepBar steps={steps} list={PROP_STEPS} {...PLAY} />
          <PropChart kind={now.chart} />
          <Readout items={[
            { label: 'Size', value: '5.1 × 4.3 in' },
            { label: 'Blades', value: '3' },
            { label: 'Mass', value: '3.17 g' },
          ]} />
        </>
      )}
      notice={[
        <>The blade angle falls from about 33° near the hub to 15° at the tip. That twist is what keeps the pitch the same all along the blade.</>,
        <>Thrust grows with the square of rpm: double the speed, four times the thrust.</>,
        <>Every estimate is checked on a thrust stand before it is trusted.</>,
      ]}
    />
  )
}

function MotorDesignLab() {
  const steps = useSteps(MOTOR_DESIGN_STEPS.length, 4500)
  const pick = usePick()
  const now = MOTOR_DESIGN_STEPS[steps.step]
  const live = useLive({ focus: now.focus, picked: pick.picked, onPick: pick.onPick })
  return (
    <Lab
      title="How we designed the 2207 motor"
      idea={<>A motor is designed backwards from the quad: <b>thrust</b> sets the rpm and torque, the rpm and battery set the <b>KV</b>, and the KV sets the <b>turns of wire</b>. In between come the magnets, the air gap and the heat. The numbers are from our <b>BLDC Motor Design Master Book</b> and the motor's datasheet.</>}
      figure={<Scene3D create={createMotorDesign} stateRef={live} view={[70, 80, 110]} target={[0, 30, 0]} floorY={0} minDistance={30} maxDistance={400} hint={HINT} label={`Our 2207 motor. ${now.title}`} />}
      caption="Our real motor from Fusion. The parts each step is about glow; the rest fade so you can see inside."
      controls={(
        <>
          <StepBar steps={steps} list={MOTOR_DESIGN_STEPS} {...PLAY} />
          <Readout items={[
            { label: 'KV', value: '1850' },
            { label: 'Layout', value: '12N14P' },
            { label: 'Mass', value: '41.2 g' },
          ]} />
          <Picked name={pick.picked} info={pick.picked && motorInfoFor(pick.picked)} onClear={pick.clear} />
        </>
      )}
      notice={[
        <>KV and torque are two faces of one number: a lower KV motor gives more torque per amp.</>,
        <>Heat grows with the square of current, which is why the turns and wire size matter so much.</>,
        <>These are calculated values. The first prototypes will be measured and the model corrected.</>,
      ]}
    />
  )
}

function BoardLab({ title, idea, create, list, view, caption, readout, notice, label }) {
  const steps = useSteps(list.length, 4500)
  const pick = usePick()
  const now = list[steps.step]
  const [chosen, setChosen] = useState({}) // a side the student picked for a step, instead of the step's own
  const side = chosen[steps.step] || now.side || 'top'
  const live = useLive({ focus: now.focus, side, picked: pick.picked, onPick: pick.onPick })
  return (
    <Lab
      title={title}
      idea={idea}
      figure={<Scene3D create={create} stateRef={live} view={view} target={[0, 25, 0]} floorY={0} minDistance={25} maxDistance={300} hint={HINT} label={`${label}. ${now.title}`} />}
      caption={caption}
      controls={(
        <>
          <StepBar steps={steps} list={list} {...PLAY} />
          <Choices label="Side of the board" value={side} onChange={(v) => setChosen((c) => ({ ...c, [steps.step]: v }))} options={[{ id: 'top', label: 'Top' }, { id: 'bottom', label: 'Bottom' }]} />
          <Readout items={readout} />
          <Picked name={pick.picked} info={pick.picked && boardInfo(pick.picked, pick.data)} onClear={pick.clear} />
        </>
      )}
      notice={notice}
    />
  )
}

function FrameDesignLab() {
  const steps = useSteps(FRAME_STEPS.length, 4500)
  const pick = usePick()
  const now = FRAME_STEPS[steps.step]
  const live = useLive({ step: QUAD_STEPS.length - 1, armed: false, focus: now.focus, picked: pick.picked, onPick: pick.onPick })
  return (
    <Lab
      title="How we designed the frame"
      idea={<>A frame is drawn around the parts it carries. <b>Wheelbase, arm thickness, standoff height, camera tilt and battery size</b> come first, and the shape of every plate follows. This is our own design in the size class of the well-known 5-inch freestyle frames, made as a 3D model for teaching.</>}
      figure={<Scene3D create={createQuadCad} stateRef={live} view={[200, 200, 260]} target={[0, 30, 0]} floorY={0} minDistance={90} maxDistance={900} hint={HINT} label={`Our 5-inch quad. ${now.title}`} />}
      caption="The quad with our own motors, props, ESC and flight controller. The parts each step is about glow; the rest fade."
      controls={(
        <>
          <StepBar steps={steps} list={FRAME_STEPS} {...PLAY} />
          <Readout items={[
            { label: 'Wheelbase', value: '240 mm' },
            { label: 'Arms', value: '5 mm carbon' },
            { label: 'Frame', value: 'about 180 g' },
          ]} />
          <Picked name={pick.picked} info={pick.picked && quadInfoFor(pick.picked)} onClear={pick.clear} />
        </>
      )}
      notice={[
        <>Four separate arms cost a few grams more than one plate, and save the whole frame when one arm breaks.</>,
        <>Stiffness matters as much as strength: a floppy frame shakes the gyro and spoils the tune.</>,
        <>Check every dimension against the parts you actually buy before you cut carbon.</>,
      ]}
    />
  )
}

export default function Design() {
  return (
    <Chapter
      id="design"
      kicker="Chapter 5 · How we designed them"
      title="From a requirement to a real part"
      lead="Each part started as a number the quad needed and ended as a CAD or KiCad file. Walk through how our prop, motor, ESC, flight controller and frame were designed, step by step, on the real models."
    >
      <PropDesignLab />
      <MotorDesignLab />
      <BoardLab
        title="How we designed the ER60 4-in-1 ESC"
        idea={<>The ER60 runs <b>four motors</b> from one 30.5 mm board. Each motor gets a microcontroller, a gate driver and six MOSFETs, laid out once and copied four times. The board, every part and every connection were generated from one Python file and checked by KiCad. The facts are from our <b>ER60 datasheet and developer guide</b>.</>}
        create={createEscDesign}
        list={ESC_STEPS}
        view={[40, 70, 60]}
        label="Our ER60 4-in-1 ESC"
        caption="The real ER60 board from KiCad, with every component's 3D model. Click a part to see what it is from the bill of materials."
        readout={[
          { label: 'Battery', value: '3–6S' },
          { label: 'Per motor', value: '60 A class' },
          { label: 'Board', value: '47 × 45 mm, 6 layers' },
        ]}
        notice={[
          <>Two MOSFETs carry the current at any moment: at 40 A that is 7 W of heat per motor, so on-resistance is everything.</>,
          <>The low-side MOSFET sits right under the high-side one: the shortest path for the switching current.</>,
          <>Rev A is a prototype: rule-checked, not yet built. It is first powered from a bench supply with a current limit.</>,
        ]}
      />
      <BoardLab
        title="How we designed the ER-H7 flight controller"
        idea={<>The ER-H7 started as a <b>list of requirements</b>, each with a reason, then a high-level design (architecture, power tree, placement plan) and a low-level design (every pin and part). It stacks on our ER60 with a 1:1 cable and runs stock Betaflight or INAV. The facts are from our <b>ER-H7 high-level design</b>.</>}
        create={createFcDesign}
        list={FC_STEPS}
        view={[35, 60, 50]}
        label="Our ER-H7 flight controller"
        caption="The real ER-H7 board from KiCad. Click a part to see what it is from the bill of materials."
        readout={[
          { label: 'MCU', value: 'STM32H743, 480 MHz' },
          { label: 'Gyro', value: 'ICM-42688-P' },
          { label: 'Board', value: '36 × 36 mm, 6 layers' },
        ]}
        notice={[
          <>The gyro gets its own regulator and a quiet zone: noise there becomes shaky flight.</>,
          <>Copying an existing firmware target's pins means no custom firmware is needed.</>,
          <>Rev A is routed and checked, not yet built.</>,
        ]}
      />
      <FrameDesignLab />
    </Chapter>
  )
}
