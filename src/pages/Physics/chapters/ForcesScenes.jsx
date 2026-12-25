// The drawn pictures of chapter 1. Each one asks something first, then the picture answers. The hovering drone is in ForcesStory.jsx.
import { useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useFrame } from '../../FpvPiloting/useFrame.js'
import { Check, Options, Scene, Toggles } from '@components/lesson/Scene.jsx'
import { useOnShow } from '@components/lesson/onShow.js'
import Formula, { Idea } from '../Formula.jsx'
import { discArea, idealHoverPower, inducedVelocity, weight } from '../physics.js'
import styles from './ForcesScenes.module.css'

const ALL = ['frame', 'motors', 'props', 'boards', 'battery', 'camera']

// the drone from the front, in the colours of our 3D models. `turn` moves the blades (radians); `prop` is half a propeller's width
function Drone({ x = 0, y = 0, size = 1, turn = 0, prop = 58, parts = ALL }) {
  const has = (p) => parts.includes(p)
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {has('frame') && <><rect x="-116" y="-6" width="232" height="11" rx="5" className={styles.carbon} /><rect x="-40" y="-10" width="80" height="19" rx="4" className={styles.carbon} /></>}
      {has('boards') && <><rect x="-30" y="-20" width="60" height="6" rx="2" className={styles.board} /><rect x="-26" y="-30" width="52" height="5" rx="2" className={styles.board} /></>}
      {has('frame') && <><rect x="-34" y="-37" width="68" height="5" rx="2" className={styles.carbon} />{[-31, 26].map((p) => <rect key={p} x={p} y="-33" width="5" height="25" className={styles.orange} />)}</>}
      {has('battery') && <><rect x="-42" y="-80" width="84" height="43" rx="5" className={styles.battery} /><rect x="-10" y="-82" width="20" height="47" rx="2" className={styles.orange} /></>}
      {has('camera') && <><rect x="-17" y="-112" width="34" height="29" rx="5" className={styles.carbon} /><circle cx="4" cy="-98" r="9" className={styles.lens} /></>}
      {[-105, 105].map((m, i) => (
        <g key={m} transform={`translate(${m} 0)`}>
          {has('motors') && <><rect x="-15" y="-27" width="30" height="21" rx="3" className={styles.carbon} /><rect x="-15" y="-21" width="30" height="6" className={styles.orange} /></>}
          {has('props') && <><ellipse cy="-32" rx={prop} ry={prop * 0.12} className={styles.disc} /><rect x={-prop * Math.abs(Math.cos(turn + i))} y="-35" width={2 * prop * Math.abs(Math.cos(turn + i))} height="6" rx="3" className={styles.orange} /></>}
        </g>
      ))}
    </g>
  )
}

// a clock in seconds that only runs while its screen is showing
function useSeconds(running = true) {
  const showing = useOnShow()
  const calm = useReducedMotion()
  const [t, setT] = useState(0)
  useFrame((dt) => setT((v) => v + dt), showing && running && !calm)
  return t
}

/* ---- 1. small and fast against big and slow ---- */

const MASS = 0.7
const RACERS = [{ id: 'small', inches: 3, x: 250 }, { id: 'big', inches: 7, x: 750 }].map((r) => {
  const area = discArea((r.inches * 25.4) / 1000, 4)
  return { ...r, half: r.inches * 13, vi: inducedVelocity(weight(MASS), 1.225, area), power: idealHoverPower(weight(MASS), 1.225, area) }
})
const [SMALL, BIG] = RACERS
const EMPTY_AFTER = 5 // seconds on the screen for the small drone's battery
const LEFT = 1 - BIG.power / SMALL.power // what the big one still has at that moment

function RacePicture({ running, onEmpty }) {
  const calm = useReducedMotion()
  const showing = useOnShow()
  const told = useRef(false)
  const [spent, setSpent] = useState(0)
  const t = useSeconds()
  useFrame((dt) => {
    const now = calm ? EMPTY_AFTER : Math.min(EMPTY_AFTER, spent + dt)
    setSpent(now)
    if (now >= EMPTY_AFTER && !told.current) { told.current = true; onEmpty() }
  }, running && showing && spent < EMPTY_AFTER)
  return (
    <svg viewBox="0 0 1000 420" role="img" aria-label="Two drones of the same weight hovering, one on small propellers and one on big ones, each with a battery that drains">
      <line x1="500" x2="500" y1="20" y2="400" className={styles.divide} />
      {RACERS.map((r) => {
        const charge = Math.max(0, 1 - (spent / EMPTY_AFTER) * (r.power / SMALL.power))
        const dead = charge <= 0
        const y = dead ? 372 : 175 + Math.sin(t * 2 + r.x) * 3
        return (
          <g key={r.id}>
            {!dead && [-1, 1].map((side) => {
              const lines = r.id === 'small' ? 4 : 8
              return Array.from({ length: lines }, (_, i) => {
                const lx = r.x + side * 131 + (i / (lines - 1) - 0.5) * 1.7 * r.half
                return <line key={`${side}${i}`} x1={lx} x2={lx} y1={y - 30} y2="385" className={r.id === 'small' ? styles.fastAir : styles.slowAir} strokeDasharray={r.id === 'small' ? '34 22' : '12 20'} strokeDashoffset={-t * r.vi * 34} />
              })
            })}
            <Drone x={r.x} y={y} size={1.25} turn={dead ? 1.2 : t * 30} prop={r.half / 1.25} />
            <g transform={`translate(${r.x - 70} 14)`}>
              <rect width="140" height="38" rx="8" className={styles.cell} />
              <rect x="5" y="5" width={130 * charge} height="28" rx="4" className={charge < 0.25 ? styles.low : styles.charge} />
              <text x="154" y="28">{Math.round(charge * 100)} %</text>
            </g>
          </g>
        )
      })}
    </svg>
  )
}

export function RaceScene() {
  const [pick, setPick] = useState(null)
  const [empty, setEmpty] = useState(false)
  const says = !pick
    ? 'Both drones weigh the same and both hover. Take a guess, then watch the batteries.'
    : !empty
      ? 'Watch the air too: thin and fast on the left, wide and gentle on the right.'
      : <><b>{pick === 'small' ? 'Right.' : 'It was the small one.'}</b> Throwing a little air very fast wastes energy. Moving a lot of air gently gives the same push, and the big one still has {Math.round(LEFT * 100)} % left.</>
  return (
    <Scene
      name="Small and fast, or big and slow?"
      title="Which battery runs out first?"
      say={says}
      picture={<RacePicture key={pick ? 'run' : 'wait'} running={Boolean(pick)} onEmpty={() => setEmpty(true)} />}
      more={(
        <>
          <Idea title="Why a bigger, slower propeller is more efficient">
            <p>Thrust is the air&apos;s change of momentum: mass of air per second × the speed you give it. You can get the same thrust by throwing a little air very fast or a lot of air gently. The energy spent goes with the <b>square of the speed</b> you give the air, so the gentle way wastes far less. That is why a long-range drone uses big propellers and why a tiny whoop drains its battery fast.</p>
            <p>Here both drones weigh 700 g and carry the same battery. The small propellers throw air at {(2 * SMALL.vi).toFixed(0)} m/s, the big ones at {(2 * BIG.vi).toFixed(0)} m/s. The race uses the ideal power from the formula below.</p>
          </Idea>
          <Formula
            name="Momentum theory (the ideal rotor)"
            expr={<>v<sub>i</sub> = √( T ÷ 2ρA ) <br /> P<sub>ideal</sub> = T × v<sub>i</sub></>}
            symbols={[['v_i', 'speed of air through the disc, m/s'], ['ρ', 'air density, 1.225 kg/m³ at sea level'], ['A', 'disc area = π (D/2)², m²'], ['P', 'power, watts']]}
            note="This is the least power any rotor needs. Real propellers and motors need more, because of friction, spin in the wake and motor heat."
          />
        </>
      )}
    >
      <Options
        label="Which battery runs out first?"
        value={pick}
        onChange={(id) => { if (!pick) setPick(id) }}
        answer={empty ? 'small' : undefined}
        options={[{ id: 'small', label: 'Small propellers', note: '3 inch' }, { id: 'big', label: 'Big propellers', note: '7 inch' }]}
      />
      {empty && <button type="button" className={styles.again} onClick={() => { setPick(null); setEmpty(false) }}>Race again</button>}
    </Scene>
  )
}

/* ---- 2. what "twice as fast" costs ---- */

function Tiles({ count, x, small, className }) {
  const size = small ? 24 : 48
  const wide = small ? 16 : 8
  const high = size * 0.875
  return Array.from({ length: count }, (_, i) => <rect key={i} x={x + (i % wide) * size} y={368 - high - Math.floor(i / wide) * high} width={size - 4} height={high - 4} rx="3" className={className} style={{ animationDelay: `${Math.min(i * 6, 700)}ms` }} />)
}

export function LawsScene() {
  const [on, setOn] = useState([])
  const n = on.includes('speed') ? 2 : 1
  const d = on.includes('size') ? 2 : 1
  const push = n ** 2 * d ** 4
  const power = n ** 3 * d ** 5
  const says = on.length === 0
    ? 'One block of push for one block of power. Now double something.'
    : on.length === 2 ? `Both together: ${push} times the push, and ${power} times the power. No small motor could turn this.`
      : n === 2 ? 'Twice the speed gives 4 times the push, but costs 8 times the power. Speed is expensive.'
        : 'Twice the size gives 16 times the push for 32 times the power. A big propeller can turn slowly and still lift more.'
  return (
    <Scene
      name="What does doubling cost?"
      title="Double it, and see what you pay"
      say={says}
      picture={(
        <svg viewBox="0 0 1000 420" role="img" aria-label={`${push} blocks of push and ${power} blocks of power`}>
          <g className={styles.pushTiles}><Tiles count={push} x={70} small={power > 64} className={styles.tile} /><text x="70" y="415">Push: {push} ×</text></g>
          <g className={styles.powerTiles}><Tiles count={power} x={550} small={power > 64} className={styles.tile} /><text x="550" y="415">Power: {power} ×</text></g>
        </svg>
      )}
      moreLabel="Show the formula"
      more={(
        <Formula
          name="Propeller laws"
          expr={<>T = C<sub>T</sub> ρ n² D⁴ <br /> P = C<sub>P</sub> ρ n³ D⁵</>}
          symbols={[['n', 'turns per second (rpm ÷ 60)'], ['D', 'propeller diameter, m'], ['C_T', 'thrust coefficient, about 0.1 for a 5 inch propeller'], ['C_P', 'power coefficient, about 0.045']]}
          note="These are the formulas behind every thrust chart. They also say why thin air (small ρ) gives less thrust."
        />
      )}
    >
      <Toggles
        label="What to double"
        value={on}
        onToggle={(id) => setOn((now) => (now.includes(id) ? now.filter((o) => o !== id) : [...now, id]))}
        options={[{ id: 'speed', label: 'Spin twice as fast' }, { id: 'size', label: 'Propeller twice as big' }]}
      />
    </Scene>
  )
}

/* ---- 3. the twist ---- */

// from above, nose up. dir 1 turns clockwise on the screen; neighbours turn opposite ways
const FOUR = [{ x: -95, y: -95, dir: 1 }, { x: 95, y: -95, dir: -1 }, { x: -95, y: 95, dir: -1 }, { x: 95, y: 95, dir: 1 }]

function Rotor({ x, y, dir, angle, fast }) {
  const r = 68
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} className={styles.disc} />
      <g transform={`rotate(${angle * dir})`}>{[0, 120, 240].map((a) => <path key={a} d={`M0 -6 Q${r * 0.6} -15 ${r} -2 Q${r * 0.6} 6 0 6 Z`} transform={`rotate(${a})`} className={styles.orange} />)}</g>
      <circle r="11" className={styles.carbon} />
      <g transform={`scale(${dir} 1)`} className={fast ? styles.spinFast : styles.spin}><path d="M-46 -64 A79 79 0 0 1 46 -64" /><path d="M40 -78 L62 -52 L30 -54 Z" className={styles.spinHead} /></g>
    </g>
  )
}

function TwistPicture({ mode }) {
  const calm = useReducedMotion()
  const showing = useOnShow()
  const [s, setS] = useState({ body: 0, rate: 0, blades: 0 })
  useFrame((dt) => setS((v) => {
    const wanted = mode === 'one' ? -95 : mode === 'yaw' ? -40 : 0
    const rate = v.rate + (wanted - v.rate) * Math.min(1, dt * 1.6)
    return { rate, body: v.body + rate * dt, blades: v.blades + dt * (mode === 'ask' ? 0 : 260) }
  }), showing && !calm)
  const single = mode === 'ask' || mode === 'one'
  return (
    <svg viewBox="0 0 1000 420" role="img" aria-label={{ ask: 'A drone with one propeller, seen from above', one: 'The propeller turns clockwise and the drone turns the other way', four: 'Four propellers, two each way, and the drone holds still', yaw: 'One pair spins faster and the drone turns' }[mode]}>
      <g transform={`translate(500 210) scale(${single ? 1.35 : 1.05}) rotate(${s.body})`}>
        {!single && <path d="M-95 -95 L95 95 M95 -95 L-95 95" className={styles.arms} />}
        <rect x="-26" y="-78" width="52" height="156" rx="12" className={styles.carbon} />
        <rect x="-21" y="-34" width="42" height="96" rx="6" className={styles.battery} />
        <path d="M0 -72 L13 -50 L-13 -50 Z" className={styles.nose} />
        {single
          ? <Rotor x={0} y={0} dir={1} angle={s.blades} />
          : FOUR.map((r, i) => <Rotor key={i} {...r} angle={s.blades * (mode === 'yaw' && r.dir === 1 ? 1.6 : 1)} fast={mode === 'yaw' && r.dir === 1} />)}
      </g>
    </svg>
  )
}

const TWIST = {
  still: 'Look again: something has to push back on the motor. Try another answer.',
  same: 'Not quite. The motor pushes the propeller one way, so the drone gets pushed… try another answer.',
  other: 'Right. The motor twists the propeller one way, and the propeller twists the drone the other way. This twist is called torque.',
}

export function TwistScene() {
  const [pick, setPick] = useState(null)
  const [then, setThen] = useState('one')
  const known = pick === 'other'
  const says = !pick ? 'The motor is about to turn this one propeller clockwise. Take a guess.'
    : !known || then === 'one' ? TWIST[pick]
      : then === 'four' ? 'Two turn clockwise and two turn the other way. The twists cancel, and the drone holds still.'
        : 'Speed up the clockwise pair and their twist wins, so the drone turns the other way. That is how a drone yaws.'
  return (
    <Scene
      name="The twist"
      title={known ? 'A propeller twists the drone back' : 'What will the drone do?'}
      say={says}
      picture={<TwistPicture key={known ? 'run' : 'ask'} mode={known ? then : 'ask'} />}
      more={(
        <Idea title="What the motor has to fight">
          <p>The propeller pushes air down, and the air pushes the propeller back with a twisting force, <b>torque</b>. The motor must overcome it and it is also what turns the whole drone the other way. The next chapters use this to explain how a drone yaws.</p>
        </Idea>
      )}
    >
      {known ? (
        <Options label="Propellers" value={then} onChange={setThen} options={[{ id: 'one', label: 'One propeller' }, { id: 'four', label: 'Four, two each way' }, { id: 'yaw', label: 'Speed up one pair' }]} />
      ) : (
        <Options label="What will the drone do?" value={pick} onChange={setPick} answer="other" options={[{ id: 'still', label: 'Stay still' }, { id: 'same', label: 'Turn clockwise too' }, { id: 'other', label: 'Turn the other way' }]} />
      )}
    </Scene>
  )
}

/* ---- 4. the check ---- */

export function ForcesCheck() {
  return (
    <Check
      questions={[
        {
          ask: 'Your drone hovers. You strap an action camera on top. What must you do to keep hovering?',
          options: ['Nothing, it is already hovering', 'Give more throttle', 'Give less throttle'],
          right: 1,
          hint: 'Think of the scale: what happened to the weight?',
          why: 'The drone is heavier now, so the push has to grow to match the new weight.',
        },
        {
          ask: 'The motors spin twice as fast. How much more power do they need?',
          options: ['2 times', '4 times', '8 times'],
          right: 2,
          hint: 'Remember the blocks. The push grew 4 times, and the power grew more than that.',
          why: 'Twice the speed gives 4 times the push but takes 8 times the power.',
        },
        {
          ask: 'You are building a drone for long flights. Which propellers do you choose?',
          options: ['Big ones, turning slowly', 'Small ones, turning fast'],
          right: 0,
          hint: 'Think back to the race. Whose battery was empty first?',
          why: 'Big, slow propellers move a lot of air gently, and that wastes the least energy.',
        },
      ]}
      remember={['When push equals weight, the drone hovers.', 'A propeller throws air down, and the air pushes the drone up.', 'A lot of air moved slowly costs less battery than a little air moved fast.']}
    />
  )
}
