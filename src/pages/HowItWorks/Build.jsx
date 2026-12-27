import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Play, Square } from 'lucide-react'
import { Story } from '@components/lesson/Scene.jsx'
import { useLive } from '../DroneHardware/labHelpers.js'
import Scene3D from '../DroneHardware/widgets/Scene3D.jsx'
import { createQuadCad } from '../DroneHardware/widgets/cadScenes.js'
import styles from './HowItWorks.module.css'

// `at` is the step of the 3D model (cadScenes QUAD_STEPS), `light` the parts to point out when they are not the ones just added.
const STEPS = [
  {
    id: 'kit', at: 0, title: 'Lay out the kit',
    what: 'This is our own 5-inch drone, straight from our design files. Before you pick up a tool, put every part on the table and count it.',
    need: ['A clear table with good light', 'A small box for the screws'],
    how: ['Match every part with the parts list.', 'Look at the frame for cracks and at the boards for loose pieces.'],
    check: 'You can name every part and nothing is missing.',
  },
  {
    id: 'motors', at: 1, title: 'Screw on the four motors',
    what: 'The motors make the push that lifts the drone. Each one sits at the end of an arm, with its wires running along the arm to the middle.',
    need: ['16 screws, M3 × 8', 'Hex driver that fits the screw head'],
    how: ['Put all four screws in with your fingers first.', 'Tighten them crosswise, a little at a time.', 'Turn the motor by hand. It must spin freely.'],
    check: 'No screw touches the copper windings inside the motor.',
  },
  {
    id: 'stack', at: 2, title: 'Build the stack in the middle',
    what: 'Three boards sit on top of each other. At the bottom the ESC, which drives the motors. Above it the flight controller, the brain. On top the video transmitter.',
    need: ['4 long M3 bolts and nuts', 'Soft rubber grommets'],
    how: ['Point the arrow on the flight controller to the front.', 'Put the rubber grommets in, so shaking from the motors does not reach the motion sensor.', 'Tighten gently. The rubber should not be squashed flat.'],
    check: 'No board touches another board or the carbon frame.',
  },
  {
    id: 'solder', at: 2, light: [/^Motor/, /ESC/], title: 'Solder the motors and the battery lead',
    what: 'Each motor has three wires, and each wire goes to its own pad on the ESC. The thick red and black battery lead goes to the two big pads.',
    need: ['Soldering iron, solder and flux', 'A capacitor for the battery pads'],
    how: ['Cut each motor wire to length and tin it.', 'Heat the pad and the wire together, then add solder.', 'Red goes to plus and black to minus. Look twice, because a mistake here destroys the ESC.'],
    check: 'Every joint is shiny and smooth, and a gentle pull does not move the wire.',
  },
  {
    id: 'receiver', at: 3, title: 'Connect the receiver',
    what: 'The receiver is the drone\'s ear. It hears your radio and passes your stick movements to the flight controller.',
    need: ['4 thin wires: 5 V, GND, TX, RX'],
    how: ['Connect TX on the receiver to RX on the flight controller, and RX to TX. One talks, the other listens.', 'Keep the small antenna away from carbon and from the battery lead.'],
    check: 'The antenna is fixed and cannot reach a propeller.',
  },
  {
    id: 'camera', at: 4, title: 'Fit the camera',
    what: 'The camera is your eyes. It is tilted up, because the drone leans forward when it flies fast.',
    need: ['4 screws, M2 × 5 or shorter', '1.5 mm hex driver'],
    how: ['Hold the camera between its two side plates.', 'Begin with a small tilt, about 15 to 20 degrees. Fast pilots use more.'],
    check: 'The camera does not stick out past the plates, so the frame takes the hit in a crash.',
  },
  {
    id: 'test', at: 4, light: [/^Stack/], title: 'Test it before you close it',
    what: 'This is the first time the drone gets power, and it is the moment most beginners burn a board. So check first, and leave the propellers off.',
    need: ['Multimeter', 'Smoke stopper'],
    how: ['Use the multimeter to check that plus and minus are not joined.', 'Plug the battery in through a smoke stopper. If plus and minus touch somewhere, it cuts the current before anything burns.', 'In Betaflight, turn each motor slowly and check its place and its direction.'],
    check: 'No heat, no smell, and all four motors turn the right way.',
    learn: ['/workbench#smoke', 'How to use a smoke stopper, step by step'],
  },
  {
    id: 'top', at: 5, title: 'Standoffs and top plate',
    what: 'Eight metal posts carry the top plate. The two plates together make a stiff box that protects the boards.',
    need: ['16 screws, M3 × 8', '8 standoffs, 25 mm'],
    how: ['Screw the standoffs to the bottom plate.', 'Lay the wires so the top plate cannot pinch one.', 'Put the top plate on and tighten crosswise.'],
    check: 'Nothing rattles when you shake the frame gently.',
  },
  {
    id: 'antenna', at: 6, title: 'Video antenna at the back',
    what: 'The antenna sends the camera picture to your goggles. Carbon blocks radio, so the antenna points up and back, clear of the frame.',
    need: ['The antenna and a cable tie'],
    how: ['Fix the antenna so it bends in a crash and does not break.', 'Never power the video transmitter without its antenna. It can overheat and fail.'],
    check: 'The antenna cannot touch a propeller, even when it bends.',
  },
  {
    id: 'props', at: 7, title: 'Propellers, always last',
    what: 'Two propellers turn clockwise and two turn anticlockwise. Neighbours always turn opposite ways, so their twisting forces cancel.',
    need: ['2 clockwise and 2 anticlockwise propellers', '8 mm nut driver'],
    how: ['Unplug the battery first.', 'Match each propeller to the direction its motor turns. The raised edge goes first into the air.', 'Tighten the lock nut until the propeller cannot slip.'],
    check: 'Turn every propeller by hand. It clears the frame, the wires and the battery strap.',
  },
  {
    id: 'battery', at: 8, title: 'Battery on, and it is a drone',
    what: 'The battery is the heaviest part, so it decides where the drone balances. It sits in the middle, held by a strap on a grip pad.',
    need: ['6S LiPo battery', 'Strap and grip pad'],
    how: ['Pull the strap tight so the battery cannot slide.', 'Hold the drone at its middle with two fingers. It should stay level.', 'Plug in only when you are outside, ready to fly and everybody stands clear.'],
    check: 'Ready to fly, it weighs about 600 g.',
  },
]
const LAST = 8
const PACE = 1500 // time for each part while the whole build plays, ms

export default function Build() {
  const [now, setNow] = useState(0)
  const [play, setPlay] = useState(null) // the model step while the whole build plays by itself
  const onStep = useCallback((i) => { setNow(i); setPlay(null) }, [])
  useEffect(() => {
    if (play === null) return undefined
    const timer = setTimeout(() => setPlay(play < LAST ? play + 1 : null), play === LAST ? 5000 : PACE)
    return () => clearTimeout(timer)
  }, [play])
  const s = STEPS[now]
  const at = play ?? s.at
  const state = useLive({ step: at, armed: at === LAST, throttle: 0.25, focus: play === null ? s.light : undefined })

  return (
    <Story
      onStep={onStep}
      steps={STEPS.map((x) => ({
        id: x.id,
        name: x.title,
        title: x.title,
        say: x.what,
        body: (
          <div className={styles.job}>
            <div><h4>You need</h4><ul>{x.need.map((n) => <li key={n}>{n}</li>)}</ul></div>
            <div><h4>Do this</h4><ol>{x.how.map((n) => <li key={n}>{n}</li>)}</ol></div>
            <p><b>Check:</b> {x.check}</p>
            {x.learn && <p><Link to={x.learn[0]}>{x.learn[1]}</Link></p>}
          </div>
        ),
      }))}
      picture={(
        <div className={styles.view}>
          <Scene3D create={createQuadCad} stateRef={state} view={[250, 210, 330]} target={[0, 20, 0]} minDistance={120} maxDistance={900} label={`The drone being built: ${s.title}`} />
          <button type="button" className={styles.replay} onClick={() => setPlay(play === null ? 0 : null)}>
            {play === null ? <><Play size={16} aria-hidden="true" /> Watch the whole build</> : <><Square size={14} aria-hidden="true" /> Stop</>}
          </button>
        </div>
      )}
    />
  )
}
