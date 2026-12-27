import { useState } from 'react'
import { ART } from '@config/academy'
import { small } from '@lib/img'
import { Missions, Options, Scene } from '@components/lesson/Scene.jsx'
import { Chapter, Slider } from '../../DroneHardware/parts.jsx'
import { GREEN_TOP, LOW_KM, LOW_TOP, RED_KM, YELLOW_KM, ZONES, feet, freeTop, zoneNear } from '../rules.js'
import styles from '../WhereToFly.module.css'

const COLOURS = [
  { id: 'green', label: 'Green', say: 'Like a green traffic light: go, but there is still a limit. Up to 120 m above the ground you ask nobody. You still have to look at the map before every flight.', facts: ['120 m (400 ft)', 'Nobody', 'Yes, with the right papers'] },
  { id: 'yellow', label: 'Yellow', say: 'Like a barrier with a guard: it opens when the guard says yes. Real aircraft use this air, so the people who guide them must agree before you take off.', facts: ['0 m without permission', 'Air traffic control', 'Only after a clear yes'] },
  { id: 'red', label: 'Red', say: 'Like a wall. No drone may fly here at any height, not even a tiny one at knee height. Only the Central Government can allow a flight.', facts: ['0 m, for every drone', 'The Central Government', 'No. Choose another place'] },
]

// ---- a slice through the air beside an airport ----

const KM = 16
const TOP = 200
const x = (km) => 70 + (km / KM) * 640
const y = (m) => 330 - (m / TOP) * 290
const Zone = ({ from, to, low, high, zone }) => <rect x={x(from)} width={x(to) - x(from)} y={y(high)} height={y(low) - y(high)} className={styles.zone} data-zone={zone} />

function Slice({ km, metres }) {
  const zone = zoneNear(km, metres)
  return (
    <svg viewBox="-16 0 756 400" role="img" aria-label={`A drone ${metres}\u00a0m high, ${km}\u00a0km from an airport: ${ZONES[zone].name.toLowerCase()} zone`}>
      <Zone from={0} to={RED_KM} low={0} high={TOP} zone="red" />
      <Zone from={RED_KM} to={YELLOW_KM} low={0} high={TOP} zone="yellow" />
      <Zone from={YELLOW_KM} to={LOW_KM} low={LOW_TOP} high={TOP} zone="yellow" />
      <Zone from={YELLOW_KM} to={LOW_KM} low={0} high={LOW_TOP} zone="green" />
      <Zone from={LOW_KM} to={KM} low={GREEN_TOP} high={TOP} zone="yellow" />
      <Zone from={LOW_KM} to={KM} low={0} high={GREEN_TOP} zone="green" />
      {[0, 60, 120, 200].map((m) => <text key={m} x="60" y={y(m) + 5} textAnchor="end" className={styles.mark}>{m} m</text>)}
      {[0, 5, 8, 12, 16].map((k) => <text key={k} x={x(k)} y="354" textAnchor="middle" className={styles.mark}>{k}</text>)}
      <text x={x(8)} y="386" textAnchor="middle" className={styles.mark}>distance from the edge of the airport (km)</text>
      <text x={x(2.5)} y="70" textAnchor="middle" className={styles.name} data-on>Red</text>
      <text x={x(6.5)} y="70" textAnchor="middle" className={styles.name} data-on>Yellow</text>
      <text x={x(10)} y={y(24)} textAnchor="middle" className={styles.name} data-on>Green</text>
      <text x={x(14)} y={y(24)} textAnchor="middle" className={styles.name} data-on>Green</text>
      <path d={`M${x(0)} 330 H${x(KM)}`} className={styles.ground} />
      <path d={`M${x(0.5)} 330 v-46 h-6 v-16 h22 v16 h-6 v46 Z`} className={styles.solid} />
      <path d={`M${x(km)} ${y(metres) + 20} V330`} className={styles.string} />
      <Drone at={[x(km), y(metres)]} zone={zone} />
    </svg>
  )
}

export function Drone({ at, zone, size = 1 }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${size})`} className={styles.drone} data-zone={zone}>
      <circle r="24" />
      <path d="M-9 -9 L9 9 M9 -9 L-9 9" />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => <circle key={`${a}${b}`} cx={a * 9} cy={b * 9} r="6.5" data-rotor />)}
      <rect x="-4" y="-5.5" width="8" height="11" rx="2" />
    </g>
  )
}

export default function Zones() {
  const [colour, setColour] = useState('green')
  const [km, setKm] = useState(3)
  const [metres, setMetres] = useState(30)
  const c = COLOURS.find((o) => o.id === colour)
  const zone = zoneNear(km, metres)
  const top = freeTop(km)
  return (
    <Chapter id="zones" kicker="Chapter 1 · The three colours" title="Green, yellow and red" lead="The Government of India has painted the whole sky in three colours. The colour of your place decides if you may fly, and how high. Learn this before your first real flight.">
      <Scene
        name="What each colour means"
        title="What each colour means"
        say={c.say}
        picture={<img className={styles.plain} {...small(ART('airspace'), 720)} alt="An airport with a red ring, a yellow ring and green rings around it" />}
        moreLabel="Which places are red?"
        more={<p>The law gives no list. On the map you usually find red around airports, along the borders of India, and over military and other protected places. Some are in the middle of a city. You cannot guess them, so look at the map every time.</p>}
      >
        <Options label="Colour" options={COLOURS} value={colour} onChange={setColour} />
        <dl className={styles.facts}>
          {['How high?', 'Whom do you ask?', 'May a student fly here?'].map((q, i) => <div key={q}><dt>{q}</dt><dd>{c.facts[i]}</dd></div>)}
        </dl>
      </Scene>
      <Scene
        name="Beside an airport"
        title="Beside an airport"
        say={<><b className={styles.tag} data-zone={zone}>{ZONES[zone].name}</b> {metres} m high, {km} km away. {zone === 'red' ? 'Too close to the airport.' : zone === 'yellow' ? (top ? `Free only up to ${top}\u00a0m here. Above that, ask air traffic control.` : 'Here yellow starts at the ground. Ask before you fly at any height.') : `Free up to ${top}\u00a0m (${feet(top)}\u00a0ft) here.`}</>}
        picture={<Slice km={km} metres={metres} />}
        moreLabel="Where do these numbers come from?"
        more={(
          <>
            <p>The Drone Rules, 2021 (rule 3) give the two heights: 120 m in a green zone, and 60 m between 8 and 12 km from an airport. Everything above that is yellow.</p>
            <p>The ring from 5 to 8 km, yellow from the ground up, is in the ministry&apos;s release of the airspace map in September 2021. Closer than 5 km no number is given. The map usually shows red there, so plan it as red and read the map.</p>
          </>
        )}
      >
        <Slider label="Distance from the airport" value={km} min={0.5} max={16} step={0.5} onChange={setKm} format={(v) => `${v}\u00a0km`} />
        <Slider label="Height above the ground" value={metres} min={0} max={200} step={5} onChange={setMetres} format={(v) => `${v}\u00a0m (${feet(v)}\u00a0ft)`} />
        <Missions
          missions={[
            { text: 'Fly as high as you can without asking, 10 km from the airport.', done: km === 10 && metres === 60, after: '60 m, or 200 ft. One step more and it is yellow.' },
            { text: 'Find yellow air at the ground.', done: zone === 'yellow' && metres === 0, after: 'Between 5 and 8 km even a landed drone must wait for permission.' },
            { text: 'Fly at 120 m and stay green.', done: zone === 'green' && metres === 120, after: 'That works only 12 km or more from the airport.' },
          ]}
        />
      </Scene>
    </Chapter>
  )
}
