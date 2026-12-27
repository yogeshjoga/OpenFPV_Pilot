import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import PageWrapper from '@components/layout/PageWrapper'
import LessonPage from '@components/lesson/LessonPage.jsx'
import { Check, Options, Scene, Story, Toggles } from '@components/lesson/Scene.jsx'
import { Labelled, Pictures } from '@components/lesson/Pictures.jsx'
import useDocumentMeta from '@lib/useDocumentMeta'
import { ART } from '@config/academy'
import { Chapter, Slider } from '../DroneHardware/parts.jsx'
import RadioTest from './RadioTest.jsx'
import { CHECKED, SIMS, judge } from './requirements.js'
import styles from './SimulatorSetup.module.css'

/* ---- 1. the computer ---- */

const SYSTEM = [{ id: 'windows', label: 'Windows' }, { id: 'mac', label: 'Mac' }, { id: 'linux', label: 'Linux' }]
const RAM = [{ id: 4, label: '4 GB' }, { id: 8, label: '8 GB' }, { id: 16, label: '16 GB or more' }]
const GPU = [{ id: 0, label: 'None, built in' }, { id: 2, label: '2 GB card' }, { id: 4, label: '4 GB card' }, { id: 6, label: '6 GB or more' }]
const DISK = [{ id: 10, label: 'Under 15 GB' }, { id: 20, label: '15 to 30 GB' }, { id: 60, label: 'Over 30 GB' }]
const SAYS = { good: 'Runs well', min: 'Runs on low settings', no: 'Not enough' }

function PcCheck() {
  const [pc, setPc] = useState({ system: 'windows', ram: 8, gpu: 2, disk: 60 })
  const pick = (key) => (value) => setPc((now) => ({ ...now, [key]: value }))
  return (
    <div className={styles.check} data-lesson="Will it run on my computer?">
      <div className={styles.questions}>
        <h3>Will it run on my computer?</h3>
        <p>Choose what your computer has. On Windows, press Ctrl + Shift + Esc and open Performance to see memory and GPU.</p>
        {[['Computer', SYSTEM, 'system'], ['Memory (RAM)', RAM, 'ram'], ['Graphics card', GPU, 'gpu'], ['Free disk space', DISK, 'disk']].map(([label, options, key]) => (
          <div key={key} className={styles.question}><h4>{label}</h4><Options label={label} options={options} value={pc[key]} onChange={pick(key)} /></div>
        ))}
      </div>
      <ul className={styles.results} aria-live="polite">
        {SIMS.map((sim) => {
          const { verdict, short } = judge(sim, pc)
          return (
            <li key={sim.id} data-verdict={verdict}>
              <h4>{sim.name}</h4>
              <b>{SAYS[verdict]}</b>
              <p>{short.length ? `Because ${short.join(', and ')}.` : verdict === 'good' ? 'Meets what the maker recommends.' : 'Meets the minimum. Turn the graphics down for smooth flying.'}</p>
            </li>
          )
        })}
        <li className={styles.source}>Compared with the makers&apos; own numbers on Steam, read on {CHECKED}. Processor speed is not checked here.</li>
      </ul>
    </div>
  )
}

function Computer() {
  return (
    <Chapter id="computer" kicker="Chapter 1 · Your computer" title="What you need on the desk" lead="Five things: a computer, a screen, a controller, a USB cable and a chair that lets you sit well. Check the computer first, because it decides which simulator you can use.">
      <Scene
        name="The whole setup"
        title="Everything on one desk"
        say="No drone, no battery and no propellers yet. A crash here costs one press of the reset button."
        picture={<Labelled src={ART('sim_setup')} width={900} height={HEIGHTS.sim_setup} alt="A desk with a computer, a screen showing a drone simulator, a keyboard and a radio controller joined by a USB cable" labels={LABELS.sim_setup} />}
      >
        <ul className={styles.list}>
          <li><b>Computer with a graphics card.</b> The picture must stay smooth, or your hands learn the wrong timing.</li>
          <li><b>Controller.</b> Best is the same radio you will fly with later. Your thumbs then learn the real sticks.</li>
          <li><b>USB data cable.</b> A cable that only charges will not work.</li>
          <li><b>Internet</b> for the download. After that you can practise alone.</li>
        </ul>
      </Scene>
      <PcCheck />
    </Chapter>
  )
}

/* ---- 2. the software ---- */

const STEPS = [
  ['Make a free Steam account', 'Steam is the shop and launcher both simulators use. Get it from store.steampowered.com, and install the Steam app.'],
  ['Pick one simulator and buy it', 'One is enough to learn. The price changes with sales, so look at the page on the day.'],
  ['Install it', 'It downloads 15 to 30 GB. Leave the computer on power, and do the next chapter meanwhile.'],
  ['Start it with the radio already plugged in', 'Most simulators look for the controller when they open.'],
  ['Lower the graphics until it is smooth', 'Aim for at least 60 frames a second. Smooth matters more than pretty.'],
]

function CameraPicture({ angle }) {
  return (
    <svg viewBox="0 0 1000 420" role="img" aria-label={`A drone flying forward, tilted ${angle} degrees, with its camera looking straight ahead`}>
      <line x1="60" x2="940" y1="360" y2="360" className={styles.ground} />
      <line x1="560" x2="940" y1="205" y2="205" className={styles.sight} />
      <g transform={`translate(430 215) rotate(${angle})`}>
        <rect x="-150" y="-8" width="300" height="16" rx="8" className={styles.carbon} />
        <rect x="-62" y="-58" width="116" height="46" rx="7" className={styles.battery} />
        {[-135, 135].map((x) => <g key={x}><rect x={x - 16} y="-34" width="32" height="26" rx="4" className={styles.orange} /><ellipse cx={x} cy="-40" rx="74" ry="7" className={styles.disc} /></g>)}
        <g transform={`translate(108 -34) rotate(${-angle})`}><rect x="-20" y="-19" width="40" height="38" rx="7" className={styles.carbon} /><circle cx="21" r="11" className={styles.lens} /></g>
      </g>
      <text x="760" y="185" className={styles.word}>what you see</text>
      {Array.from({ length: Math.round(angle / 9) + 1 }, (_, i) => <line key={i} x1={210 - i * 22} x2={110 - i * 22} y1={170 + (i % 5) * 34} y2={170 + (i % 5) * 34} className={styles.wind} />)}
    </svg>
  )
}

function CameraAngle() {
  const [angle, setAngle] = useState(15)
  const says = angle <= 15 ? 'Good for your first hours. The drone moves at walking to cycling pace when the horizon looks level.' : angle <= 30 ? 'For when gates feel easy. You must fly faster just to see straight ahead.' : 'Racing territory. Slow down and you only see the sky.'
  return (
    <Scene
      name="Camera angle"
      title="The camera angle decides how fast you fly"
      say={<>A drone leans forward to move. The camera is tilted up so that you still see ahead. <b>{angle}°</b>: {says}</>}
      picture={<CameraPicture angle={angle} />}
    >
      <Slider label="Camera angle" value={angle} min={0} max={50} step={5} onChange={setAngle} format={(v) => `${v}°`} />
      <ul className={styles.list}>
        <li><b>Flight mode:</b> Angle. The drone levels itself when you let go.</li>
        <li><b>Drone:</b> an ordinary 5-inch, not a racing one.</li>
        <li><b>Rates:</b> leave them as they are for now.</li>
      </ul>
    </Scene>
  )
}

function Software() {
  return (
    <Chapter id="software" kicker="Chapter 2 · The software" title="Choose and install a simulator" lead="Uncrashed and Liftoff are the two we suggest. Both teach the same hands; your computer decides which one is easier to start with.">
      <div className={styles.sims} data-lesson="Uncrashed or Liftoff?">
        {SIMS.map((s) => (
          <article key={s.id}>
            <h3>{s.name}</h3>
            <p>{s.about}</p>
            <dl>
              <div><dt>Memory</dt><dd>{s.min.ram} GB, better {s.good.ram} GB</dd></div>
              <div><dt>Graphics</dt><dd>{s.card}</dd></div>
              <div><dt>Space</dt><dd>{s.min.disk} GB</dd></div>
              <div><dt>Works on</dt><dd>{s.systems.map((x) => SYSTEM.find((o) => o.id === x).label).join(', ')}</dd></div>
            </dl>
            <a href={s.link} target="_blank" rel="noreferrer">Open {s.name} on Steam <ExternalLink size={16} aria-hidden="true" /></a>
          </article>
        ))}
      </div>
      <div className={styles.install} data-lesson="Install it in five steps">
        <h3>Install it in five steps</h3>
        <ol>{STEPS.map(([title, text]) => <li key={title}><b>{title}</b><p>{text}</p></li>)}</ol>
      </div>
      <CameraAngle />
    </Chapter>
  )
}

/* ---- 3. the controller ---- */

const KINDS = [
  { id: 'radio', label: 'FPV radio', note: 'best', says: 'The best choice. Full-size sticks, a throttle that stays where you put it, and the same radio later flies your real drone.' },
  { id: 'gamepad', label: 'Game controller', note: 'to try', says: 'Fine for a first taste. The sticks are short and the throttle springs back to the middle, so hovering is harder and the habit does not carry over.' },
  { id: 'keyboard', label: 'Keyboard', note: 'no', says: 'It will not work. A key is only on or off, and a drone needs "a little". Both makers say you need a controller.' },
]

function Controller() {
  const [kind, setKind] = useState('radio')
  return (
    <Chapter id="controller" kicker="Chapter 3 · The controller" title="Connect your radio" lead="One USB cable turns your radio into a joystick. Then test it right here on this page before you open the simulator.">
      <Scene
        name="Which controller?"
        title="What will you hold?"
        say={KINDS.find((k) => k.id === kind).says}
        picture={<Labelled src={ART('rg_full')} width={900} height={HEIGHTS.rg_full} alt="A radio controller seen from above, with two sticks, switches and a small screen" labels={LABELS.rg_full} />}
      >
        <Options label="Controller" options={KINDS} value={kind} onChange={setKind} />
      </Scene>
      <div className={styles.install} data-lesson="Plug it in">
        <h3>Plug it in</h3>
        <ol>
          <li><b>Switch the radio on first</b><p>Then connect the USB cable to the data port, not a charge-only port.</p></li>
          <li><b>Choose &quot;USB Joystick (HID)&quot;</b><p>Radios with EdgeTX or OpenTX ask what the cable is for. Joystick is the one you want.</p></li>
          <li><b>Turn the radio&apos;s own transmitter off if you can</b><p>The simulator does not need it, and the battery lasts longer.</p></li>
          <li><b>Calibrate in the simulator</b><p>Open its controller settings, move both sticks through their full circle, then leave them in the middle.</p></li>
        </ol>
      </div>
      <Scene
        name="Test your radio here"
        title="Test your radio on this page"
        say="Plug it in and move a stick. This page finds the radio, then asks for four stick moves. Nothing is sent anywhere."
        picture={<RadioTest />}
        moreLabel="It does not show up"
        more={(
          <ul className={styles.list}>
            <li>Use Chrome or Edge on a computer. A phone browser will not see it.</li>
            <li>Try another cable. Many USB cables only charge.</li>
            <li>Unplug, choose &quot;USB Joystick (HID)&quot; again, and move a stick.</li>
            <li>Works here but not in the simulator? In Steam, open the game&apos;s Properties, then Controller, and turn Steam Input off.</li>
          </ul>
        )}
      />
    </Chapter>
  )
}

/* ---- 4. sitting and holding ---- */

const SIT = [
  { id: 'sit_good', label: 'Sitting well', says: 'Back against the chair, elbows close and bent like the letter L, feet flat. The screen is at eye height, so the neck stays straight.' },
  { id: 'sit_bad', label: 'Sitting badly', says: 'The laptop is too low, so the head drops and the back curls. The arms hang in the air and shake. After half an hour the hands get tired and the flying gets worse.' },
]
const GRIPS = [
  { id: 'rg_thumb', label: 'Thumbs on top', says: 'Only the thumbs rest on the stick ends. The fingers hold the radio from below. Easy to learn and quick for flips. Most beginners start here.' },
  { id: 'rg_pinch', label: 'Pinch', says: 'Thumb and first finger hold each stick from both sides. Finer control for smooth filming and racing lines. A neck strap helps to carry the radio.' },
]

// the names around each picture and what their arrows point at, in percent (see Labelled in Pictures.jsx)
const LABELS = {
  sim_setup: [{ to: [16, 9], text: 'Computer' }, { to: [50, 13.5], text: 'Screen' }, { to: [71.5, 57], text: 'USB cable' }, { row: 'bottom', to: [64.5, 85.5], text: 'Radio' }],
  // radio_top: [{ span: [0, 44], to: [26.5, 18.5], text: 'Throttle and yaw' }, { span: [56, 78], from: 68, to: [71.3, 19.5], text: 'Pitch and roll' }, { span: [78, 100], to: [85.3, 6.5], text: 'Switches' }, { row: 'bottom', to: [50, 66], text: 'Screen' }], // the earlier picture
  rg_full: [{ span: [0, 38], from: 18, to: [23, 29], text: 'Throttle and yaw' }, { span: [48, 76], from: 60, to: [67, 17], text: 'Pitch and roll' }, { span: [78, 100], from: 87, to: [77.5, 8], text: 'Switches' }, { row: 'bottom', to: [44, 65], text: 'Screen' }],
  sit_good: [{ span: [0, 25], from: 4, to: [5, 29], text: 'Back supported', tone: 'good' }, { span: [26, 57], from: 31, to: [28, 41], text: 'Elbows bent, close to you', tone: 'good' }, { span: [59, 100], from: 64, to: [50, 9], text: 'Eyes level with the screen', tone: 'good' }, { row: 'bottom', to: [47, 89], text: 'Feet flat', tone: 'good' }],
  sit_bad: [{ span: [0, 28], from: 5, to: [9, 32], text: 'Back not supported', tone: 'bad' }, { span: [30, 60], to: [44.2, 22], text: 'Arms in the air', tone: 'bad' }, { span: [62, 100], from: 68, to: [56.5, 23], text: 'Looking down', tone: 'bad' }, { row: 'bottom', to: [41.5, 88.5], text: 'Feet tucked in', tone: 'bad' }],
  // grip_thumb: [{ span: [55, 100], to: [71.5, 3], text: 'Thumb tip on the stick end' }, { row: 'bottom', to: [40.5, 34], text: 'Fingers hold from below' }],
  rg_thumb: [{ span: [0, 40], from: 20, to: [36, 8], text: 'Thumb end on the stick' }, { row: 'bottom', span: [30, 70], from: 56, to: [71, 36], text: 'Palms and fingers carry it' }],
  // grip_pinch: [{ span: [36, 70], to: [50.5, 7.5], text: 'Thumb and finger pinch the stick' }, { span: [72, 100], to: [79, 4.5], text: 'First finger comes over the top' }],
  rg_pinch: [{ span: [0, 40], from: 20, to: [36.5, 12], text: 'Thumb from one side' }, { span: [58, 100], from: 80, to: [65, 5], text: 'First finger from the other' }],
}
// the height of each picture file, all 900 wide
const HEIGHTS = { sim_setup: 589, rg_full: 665, sit_good: 758, sit_bad: 721, rg_thumb: 612, rg_pinch: 600 }

function Choose({ name, title, options, ask, children }) {
  const [id, setId] = useState(options[0].id)
  const now = options.find((o) => o.id === id)
  return (
    <Scene name={name} title={title} say={now.says} picture={<Labelled key={id} src={ART(id)} width={900} height={HEIGHTS[id]} alt={`${now.label}: ${now.says}`} labels={LABELS[id]} />}>
      <Options label={ask} options={options} value={id} onChange={setId} />
      {children}
    </Scene>
  )
}

const READY = [
  { id: 'back', label: 'My back touches the chair' },
  { id: 'eyes', label: 'The screen is at eye height' },
  { id: 'elbows', label: 'My elbows rest near my body' },
  { id: 'sticks', label: 'I can reach every corner with both sticks' },
  { id: 'mode', label: 'The drone is in Angle mode' },
  { id: 'reset', label: 'I know the reset button' },
]

function Ready() {
  const [on, setOn] = useState([])
  const all = on.length === READY.length
  return (
    <Scene
      name="Ready for take-off"
      title="Six things before your first flight"
      say={all ? 'All six. You are ready for your first hover: go to the next step of the roadmap, Simulator Training.' : `Press each one when it is true. ${on.length} of 6 so far.`}
      picture={<img className={styles.plain} src={ART('sim_desk')} width="900" height="601" alt="A laptop with a drone simulator, a radio joined by a cable, and goggles beside it" loading="lazy" />}
    >
      <Toggles label="Before the first flight" options={READY} value={on} onToggle={(id) => setOn((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]))} />
    </Scene>
  )
}

const STICK_SHOTS = [
  { src: ART('hero_quad'), alt: 'A drone, level' },
  { src: ART('torque_yaw'), alt: 'A drone turning on the spot' },
  { src: ART('angle_acro'), alt: 'A drone leaning' },
]

function Sticks() {
  const [at, setAt] = useState(0)
  return (
    <Story
      onStep={setAt}
      picture={<Pictures shots={STICK_SHOTS} at={at} />}
      steps={[
        { id: 'throttle', name: 'Left stick: up and down', title: 'Throttle: up and down', say: 'The left stick, up and down. It stays where you leave it. More throttle, more push. Find the place where the drone hovers and remember how it feels.', body: <p className={styles.try}><b>Try it:</b> eyes closed, move the stick from the bottom to the middle, ten times.</p> },
        { id: 'yaw', name: 'Left stick: left and right', title: 'Yaw: turn on the spot', say: 'The left stick, left and right. The drone turns like your head turns, without leaning.', body: <p className={styles.try}><b>Try it:</b> push it a little to the side without changing the height of the stick. That is the hard part.</p> },
        { id: 'lean', name: 'Right stick: lean', title: 'Pitch and roll: lean to move', say: 'The right stick leans the drone. Up leans the nose down and it flies forward. Left and right lean it sideways.', body: <p className={styles.try}><b>Try it:</b> draw a slow circle with the right stick while the left one stays perfectly still.</p> },
      ]}
    />
  )
}

function Posture() {
  return (
    <Chapter id="posture" kicker="Chapter 4 · Your body and hands" title="Sit well, hold it well" lead="Good flying starts in the chair. If your body is relaxed, your thumbs can make small, calm moves. Get this right on day one, because a habit is hard to change later.">
      <Choose name="How to sit" title="How do you sit?" ask="Compare" options={SIT}>
        <ul className={styles.list}>
          <li>Rest your forearms on your body or the chair&apos;s arms, not in the air.</li>
          <li>On a laptop? Put it on a few books to bring the screen up.</li>
          <li>Stop for five minutes after every twenty. Tired hands learn mistakes.</li>
        </ul>
      </Choose>
      <Choose name="How to hold the sticks" title="Thumbs, or pinch?" ask="Grip" options={GRIPS}>
        <ul className={styles.list}>
          <li>Neither is wrong. Try each for a day, choose one, and stay with it.</li>
          <li>Hold the radio lightly. If your knuckles are white, breathe out and loosen.</li>
          <li>Stick ends can be screwed higher or lower. Higher gives finer moves.</li>
        </ul>
      </Choose>
      <Sticks />
      <Ready />
      <Check
        questions={[
          { ask: 'Your simulator picture jumps and stutters. What do you change first?', options: ['The camera angle', 'The graphics settings', 'The flight mode'], right: 1, hint: 'Think about what makes the computer work hard.', why: 'Lower graphics give a smoother picture, and a smooth picture teaches your hands the right timing.' },
          { ask: 'The radio is plugged in but the computer sees nothing. What is the likely reason?', options: ['The radio needs a drone nearby', 'A charge-only cable, or joystick mode not chosen', 'The simulator is not installed'], right: 1, hint: 'What did the radio ask when you connected the cable?', why: 'Use a data cable and choose "USB Joystick (HID)" on the radio.' },
          { ask: 'Where should your eyes meet the screen?', options: ['Looking down at it', 'Straight ahead', 'It does not matter'], right: 1, hint: 'Look at the green line in the sitting picture.', why: 'A straight neck keeps your shoulders loose, and loose shoulders give you steady hands.' },
        ]}
        remember={['A smooth picture matters more than a pretty one.', 'Use the radio you will really fly with.', 'Back supported, elbows close, hands loose.']}
      />
    </Chapter>
  )
}

const CHAPTERS = [
  { id: 'computer', title: 'Your computer', Body: Computer },
  { id: 'software', title: 'The software', Body: Software },
  { id: 'controller', title: 'The controller', Body: Controller },
  { id: 'posture', title: 'Sit well, hold it well', Body: Posture },
]

export default function SimulatorSetup() {
  useDocumentMeta('Set Up an FPV Drone Simulator: PC, Uncrashed, Liftoff and Radio | EGIRE Robotics', 'Check if your computer can run Uncrashed or Liftoff, install it, connect your radio and test it in the browser, and learn how to sit and hold the sticks.')
  return (
    <PageWrapper quiet>
      <LessonPage course="Set up your simulator" chapters={CHAPTERS} note="Uncrashed and Liftoff belong to their makers. We have no link with them; we suggest them because students learn well on them." />
    </PageWrapper>
  )
}
