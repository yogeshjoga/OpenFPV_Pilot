import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { Options, Scene } from '@components/lesson/Scene.jsx'
import { Chapter, Slider } from '../../DroneHardware/parts.jsx'
import { CLASSES, GREEN_TOP, LOW_TOP, USES, classOf, feet, papers } from '../rules.js'
import styles from '../WhereToFly.module.css'

// ---- five drones under one ceiling ----

const SKIES = [
  { id: 'far', label: 'Green zone', note: 'more than 12 km from an airport', zone: 'green', top: GREEN_TOP, say: `Every class stops at the same line: ${GREEN_TOP}\u00a0m (${feet(GREEN_TOP)}\u00a0ft). A heavier drone may not fly higher.` },
  { id: 'low', label: 'Green zone, lower', note: '8 to 12 km from an airport', zone: 'green', top: LOW_TOP, say: `Again one line for all: ${LOW_TOP}\u00a0m (${feet(LOW_TOP)}\u00a0ft).` },
  { id: 'yellow', label: 'Yellow zone', note: 'after permission', zone: 'yellow', top: null, say: 'Every drone waits on the ground. When air traffic control says yes, it also says how high. That height is written in your permission.' },
  { id: 'red', label: 'Red zone', note: 'at any height', zone: 'red', top: 0, say: 'No height at all, for no drone. A nano drone is not an exception. Only the Central Government can allow a flight.' },
]
const line = (m) => 300 - (m / 150) * 250

function Ceiling({ sky }) {
  const up = sky.top ? line(sky.top) : 282
  return (
    <svg viewBox="0 0 740 380" role="img" aria-label={`Five drones, from nano to large, in the ${sky.label.toLowerCase()}. ${sky.say}`}>
      <rect x="0" y={sky.top ? line(sky.top) : 0} width="740" height={sky.top ? 300 - line(sky.top) : 300} className={styles.zone} data-zone={sky.zone} />
      {sky.top > 0 && <rect x="0" y="0" width="740" height={line(sky.top)} className={styles.zone} data-zone="yellow" />}
      {sky.top > 0 && <path d={`M0 ${line(sky.top)} H740`} className={styles.ceiling} />}
      <text x="16" y={sky.top ? line(sky.top) - 12 : 34} className={styles.name} data-on>{sky.top ? `${sky.top}\u00a0m (${feet(sky.top)}\u00a0ft)` : sky.zone === 'red' ? 'Closed at every height' : 'Ask first'}</text>
      <path d="M0 300 H740" className={styles.ground} />
      {CLASSES.map((c, i) => {
        const r = 11 + i * 6
        return (
          <g key={c.id}>
            <g className={styles.flyer} data-zone={sky.zone} style={{ transform: `translate(${76 + i * 147}px, ${up + (sky.top ? r + 8 : 6 - r * 0.6)}px)` }}>
              <path d={`M${-r} 0 H${r} M${-r} ${-r * 0.4} V${r * 0.2} M${r} ${-r * 0.4} V${r * 0.2} M${-r * 1.6} ${-r * 0.4} H${-r * 0.4} M${r * 0.4} ${-r * 0.4} H${r * 1.6}`} />
              <rect x={-r * 0.45} y={-r * 0.25} width={r * 0.9} height={r * 0.7} rx="3" />
            </g>
            <text x={76 + i * 147} y="334" textAnchor="middle" className={styles.name}>{c.name}</text>
            <text x={76 + i * 147} y="360" textAnchor="middle" className={styles.mark}>{['to 250 g', 'to 2 kg', 'to 25 kg', 'to 150 kg', 'over 150 kg'][i]}</text>
          </g>
        )
      })}
    </svg>
  )
}

// ---- which papers ----

const WEIGHTS = [80, 150, 249, 400, 700, 1200, 2000, 3500, 8000, 16000, 25000, 40000, 90000, 150000, 250000]
const weigh = (g) => (g < 1000 ? `${g} g` : `${(g / 1000).toLocaleString('en-IN')} kg`)

export default function Drones() {
  const [sky, setSky] = useState('far')
  const [w, setW] = useState(4)
  const [use, setUse] = useState('fun')
  const now = SKIES.find((s) => s.id === sky)
  const grams = WEIGHTS[w]
  const group = classOf(grams)
  const list = papers(grams, use)
  const count = list.filter((p) => p.need).length
  return (
    <Chapter id="drones" kicker="Chapter 3 · Your drone" title="Which drone, how high, which papers" lead="Many people think a small drone may fly in places where a big one may not. In India the place decides the height. The weight decides the papers.">
      <Scene
        name="How high may each drone fly?"
        title="How high may each drone fly?"
        say={now.say}
        picture={<Ceiling sky={now} />}
        moreLabel="I read other heights"
        more={<p>You may read &quot;nano: 50 feet&quot; or &quot;micro: 200 feet&quot;. Those limits come from older rules. The Drone Rules, 2021 ended the older rules (rule 55) and give one height for each zone, for every class.</p>}
      >
        <Options label="Where is the drone?" options={SKIES} value={sky} onChange={setSky} />
      </Scene>
      <Scene
        name="Which papers do you need?"
        title="Which papers do you need?"
        say={<><b>{weigh(grams)}</b> is a <b>{group.name}</b> drone, like {group.like}. For this flight you need {count === 0 ? 'none of the four papers' : `${count} of the 4 papers`}.</>}
        picture={(
          <ul className={styles.papers} aria-live="polite">
            {list.map((p) => (
              <li key={p.id} data-need={p.need || undefined}>
                {p.need ? <Check size={22} aria-hidden="true" /> : <X size={22} aria-hidden="true" />}
                <div><h4>{p.name} <span>{p.need ? 'needed' : 'not needed'}</span></h4><p>{p.why} <small>Rule {p.rule}</small></p></div>
              </li>
            ))}
          </ul>
        )}
        moreLabel="What about FPV goggles?"
        more={(
          <>
            <p>For fun and learning, a drone up to 25 kg counts as a model aircraft. Then it needs no type certificate, but it must stay where you can see it. The rules do not mention goggles.</p>
            <p>So when you wear goggles, put a friend beside you who watches the drone and the sky all the time, and stay close.</p>
          </>
        )}
      >
        <Slider label="Weight with battery, camera and load" value={w} min={0} max={WEIGHTS.length - 1} step={1} onChange={setW} format={(v) => weigh(WEIGHTS[v])} />
        <Options label="What is the flight for?" options={USES} value={use} onChange={setUse} />
      </Scene>
      <div className={styles.wide} data-lesson="Three things to know today">
        <h3>Three things to know today</h3>
        <div className={styles.cards}>
          <article data-zone="yellow"><h4>You built the drone yourself</h4><p>It has no type certificate. When we looked on 25 December 2026, the DGCA had stopped giving numbers to such drones until further notice. Ask the DGCA or your college before you fly it outdoors.</p></article>
          <article data-zone="yellow"><h4>Your drone is a nano</h4><p>Many websites say that nano drones need no number. The text of the Drone Rules, 2021 gives them no such exception (rule 14), only for the pilot certificate, the type certificate and the insurance. Ask the DGCA before you fly one outdoors. Indoors is the easy way to learn.</p></article>
          <article data-zone="green"><h4>Your college does research</h4><p>A recognised college, a recognised startup or a drone maker needs no number, no pilot certificate and no type certificate for research and testing. It must happen in a green zone, on its own ground (rule 42). Flying for fun does not count.</p></article>
        </div>
      </div>
    </Chapter>
  )
}
