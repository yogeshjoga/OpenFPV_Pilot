// The smoke stopper: what it does, how to use it and what it cannot do. Between the last solder joint and the first battery.
import { useState } from 'react'
import { Check, More, Options, Scene, Story } from '@components/lesson/Scene.jsx'
import { Pictures } from '@components/lesson/Pictures.jsx'
import { ART } from '@config/academy'
import { small } from '@lib/img'
import { Chapter } from '../DroneHardware/parts.jsx'
import { BUILDS, power, WAYS } from './stopper.js'
import shared from './Workbench.module.css'
import styles from './Stopper.module.css'

/* ---- try it ---- */

const MOTORS = [[700, 110], [850, 110], [700, 310], [850, 310]]
function Bench({ way, build, r }) {
  const box = way === 'box'
  const flows = r.amps > 0
  return (
    <svg viewBox="0 0 920 420" role="img" aria-label={`A battery and a drone${box ? ' with a smoke stopper between them' : ', joined directly'}. ${r.title}`}>
      <rect x="40" y="145" width="165" height="130" rx="14" className={styles.battery} />
      <text x="122" y="218" className={styles.onDark}>6S LiPo</text>
      <text x="122" y="326" className={styles.name}>battery</text>
      {MOTORS.map(([x, y]) => <g key={`${x}-${y}`} className={styles.motor} data-turns={(build === 'spin' && !r.cut) || undefined}><path d={`M775 210L${x} ${y}`} /><circle cx={x} cy={y} r="30" /><path d={`M${x - 20} ${y}H${x + 20}`} data-mark /></g>)}
      <rect x="725" y="150" width="100" height="120" rx="12" className={styles.board} />
      <g className={styles.wires} data-flows={flows || undefined} data-hot={r.burnt || undefined}>
        <path d="M200 185H750" data-pole="plus" />
        <path d="M200 235H750" data-pole="minus" />
        {flows && <path d="M200 185H750" data-flow />}
        {flows && <path d="M750 235H200" data-flow />}
      </g>
      {build === 'bridge' && <path d="M750 185V235" className={styles.blob} />}
      {[185, 235].map((y) => <circle key={y} cx="750" cy={y} r="13" className={styles.pad} />)}
      <text x="775" y="396" className={styles.name}>drone</text>
      {r.burnt && [[770, 130, 24], [800, 92, 32], [760, 58, 28]].map(([x, y, q]) => <circle key={y} cx={x} cy={y} r={q} className={styles.smoke} />)}
      {box && (
        <g>
          <rect x="350" y="130" width="230" height="160" rx="18" className={styles.box} />
          <rect x="364" y="144" width="202" height="132" rx="10" className={styles.face} />
          <circle cx="415" cy="196" r="22" className={styles.lamp} data-light="ok" data-on={r.light === 'ok' || undefined} />
          <circle cx="515" cy="196" r="22" className={styles.lamp} data-light="short" data-on={r.light === 'short' || undefined} />
          <text x="415" y="254" className={styles.onDark}>OK</text>
          <text x="515" y="254" className={styles.onDark}>SHORT</text>
          <text x="465" y="336" className={styles.name}>smoke stopper</text>
        </g>
      )}
      <text x="465" y="82" className={styles.amps}>{r.burnt ? 'over 100 A' : r.cut ? '0 A, cut off' : `${r.amps} A`}</text>
    </svg>
  )
}

function TryIt() {
  const [build, setBuild] = useState('bridge')
  const [way, setWay] = useState('box')
  const r = power({ build, way })
  return (
    <Scene
      name="With and without"
      title="Plug it in, with and without"
      say={<><b>{r.title}</b> {r.say}</>}
      picture={<Bench way={way} build={build} r={r} />}
      moreLabel="Do I know this from home?"
      more={<p>Yes. In the fuse box of your house sits a safety switch. When a broken iron makes a short, the switch falls and the house does not burn. A smoke stopper is that switch for your drone.</p>}
    >
      <Options label="The drone" value={build} onChange={setBuild} options={BUILDS} />
      <Options label="The way to the battery" value={way} onChange={setWay} options={WAYS} />
    </Scene>
  )
}

/* ---- how to use it ---- */

const STEPS = [
  { id: 'know', art: 'sm_pins', alt: 'A smoke stopper seen from the battery end. The yellow plug in front has two pins, the plug at the far end has two sockets', title: 'Know its two ends', say: 'A smoke stopper is a small box between the battery and the drone. It lets a little current through and cuts off when the drone wants too much.', how: ['The plug with pins takes the battery.', 'The plug with sockets takes the drone.', 'If it has a switch: 1 A for a tiny whoop, 2 A for a 5-inch drone.'], watch: 'Read the label. The battery must not have more cells than the stopper allows.' },
  { id: 'plug', art: 'bd_smoke', alt: 'An orange battery, the smoke stopper and a drone without propellers, plugged together one after the other', title: 'Plug it in, in this order', say: 'It is the second test, not the first. The multimeter always comes before it.', how: ['Propellers off. Antenna on the video transmitter.', 'Meter on continuity, on the battery plug of the drone: no steady beep.', 'Battery into the stopper.', 'Stopper into the drone. Keep one hand on the plug.'], watch: 'The drone lies on a surface that cannot burn, and nothing made of metal lies under it.' },
  { id: 'green', art: 'sm_ok', alt: 'The top of the smoke stopper. The green light, marked OK, is on', title: 'Green: no short', say: 'The boards light up and the motors play their start melody.', how: ['Wait ten seconds. Look, and smell.', 'Touch the boards with a finger: warm is fine, hot is not.', 'Unplug the battery and take the stopper out.'], watch: 'Never fly with it. The motors need far more current than it lets through.' },
  { id: 'red', art: 'sm_short', alt: 'The top of the smoke stopper. The red light, marked SHORT, is on', title: 'Red: stop and search', say: 'The stopper has done its work. Your boards are most likely still fine.', how: ['Unplug the battery first.', 'Look for solder between two pads, a loose thread of wire, a capacitor the wrong way round, or plus and minus swapped.', 'Repair it, and measure again until the meter stays silent.', 'Press reset and try again, through the stopper.'], danger: true, watch: 'Never plug the battery in directly "just to see". That is how boards burn.' },
]
const SHOTS = STEPS.map((s) => ({ src: ART(s.art), alt: s.alt }))
function HowTo() {
  const [at, setAt] = useState(0)
  return (
    <Story
      onStep={setAt}
      picture={<Pictures at={at} shots={SHOTS} />}
      steps={STEPS.map((s) => ({ ...s, name: s.title, body: <><ol className={shared.steps}>{s.how.map((x) => <li key={x}>{x}</li>)}</ol><p className={shared.watch}><b>{s.danger ? 'Danger:' : 'Check:'}</b> {s.watch}</p></> }))}
    />
  )
}

function Limits() {
  return (
    <section className={styles.limits} data-lesson="What it cannot do">
      <h3>What it cannot do</h3>
      <p>A smoke stopper feels only one thing: too much current. These mistakes take little current, so the light stays green.</p>
      <ul>
        <li><b>Too much voltage.</b> A 5 V camera on the 10 V pad still dies.</li>
        <li><b>Swapped signal wires.</b> TX on TX does no harm, but the part stays silent.</li>
        <li><b>A video transmitter without its antenna.</b> It overheats from inside.</li>
      </ul>
      <More label="Can I make one myself?">
        <img className={styles.bulb} {...small(ART('sm_bulb'), 480)} width="900" height="335" alt="Two yellow XT60 plugs joined by a black wire, and by a red wire that runs through a glowing car bulb" loading="lazy" />
        <p>Many builders solder a 12 V, 21 W car bulb into the red wire between two XT60 plugs. If all is well, the bulb flashes once or stays dark. If there is a short, it stays bright, and the bulb takes the power instead of your board.</p>
        <p>A 12 V bulb is made for 2S and 3S batteries. For 4S to 6S use an electronic smoke stopper. A bulb gets hot, so do not hold it.</p>
      </More>
    </section>
  )
}

export function StopperChapter() {
  return (
    <Chapter id="smoke" kicker="Build a drone · 9" title="Use a smoke stopper" lead="Everybody makes a bad solder joint one day. This small box decides whether it costs you a minute or a drone.">
      <TryIt />
      <HowTo />
      <Limits />
      <Check
        questions={[
          { ask: 'When do you use a smoke stopper?', options: ['On every flight', 'At the first power-up, and after every repair'], right: 1, why: 'That is when a new mistake can be hiding.', hint: 'The motors need more current in flight than it lets through.' },
          { ask: 'The red light comes on. What is first?', options: ['Unplug the battery', 'Press reset', 'Try without the stopper'], right: 0, why: 'First no power, then search with the meter.', hint: 'Work on the drone only when it has no power.' },
          { ask: 'The light is green. Is every wire right?', options: ['Yes', 'No, only plus and minus are not joined'], right: 1, why: 'Wrong voltage and swapped signal wires take little current, so it does not see them.', hint: 'It feels only too much current.' },
        ]}
        remember={['Meter first, then smoke stopper, then the battery alone.', 'Pins to the battery, sockets to the drone.', 'Red: unplug, search, repair, measure.', 'Take it out before you fly.']}
      />
    </Chapter>
  )
}
