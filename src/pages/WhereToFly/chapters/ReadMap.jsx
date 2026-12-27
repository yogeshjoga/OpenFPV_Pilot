import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { Missions, Options, Scene, Toggles } from '@components/lesson/Scene.jsx'
import { Chapter } from '../../DroneHardware/parts.jsx'
import { LOW_KM, PLACES, RED_KM, TEMPORARY_HOURS, TOWN, YELLOW_KM, ZONES, feet, readMap } from '../rules.js'
import { MAP_LINK } from '../links.js'
import { Drone } from './Zones.jsx'
import styles from '../WhereToFly.module.css'

const S = 20 // pixels to a kilometre
const { airport: A } = TOWN

function Ring({ km, zone }) {
  return <rect x={(A.x - A.halfWide - km) * S} y={(A.y - A.halfHigh - km) * S} width={(A.halfWide + km) * 2 * S} height={(A.halfHigh + km) * 2 * S} rx={km * S} className={styles.ring} data-zone={zone} />
}

function Town({ at, event, onPick }) {
  const point = at
  const now = readMap(point, event)
  const press = (e) => {
    const box = e.currentTarget.getBoundingClientRect()
    onPick({ x: Math.round(((e.clientX - box.left) / box.width) * TOWN.width * 5) / 5, y: Math.round(((e.clientY - box.top) / box.height) * TOWN.height * 5) / 5 })
  }
  return (
    <svg viewBox={`0 0 ${TOWN.width * S} ${TOWN.height * S}`} className={styles.map} role="img" aria-label={`Practice map. The drone stands in a ${ZONES[now.zone].name.toLowerCase()} zone.`} onClick={press}>
      <rect width="100%" height="100%" className={styles.zone} data-zone="green" />
      <Ring km={LOW_KM} zone="low" />
      <Ring km={YELLOW_KM} zone="yellow" />
      <Ring km={RED_KM} zone="red" />
      <text x={A.x * S} y={5.6 * S} textAnchor="middle" className={styles.name}>Red</text>
      <text x={A.x * S} y={2.3 * S} textAnchor="middle" className={styles.name}>Yellow</text>
      <text x={19.6 * S} y={4 * S} textAnchor="middle" className={styles.name}>60 m</text>
      <text x={24.4 * S} y={3 * S} textAnchor="middle" className={styles.name}>120 m</text>
      {TOWN.closed.map((c) => (
        <g key={c.id}>
          <circle cx={c.x * S} cy={c.y * S} r={c.r * S} className={styles.ring} data-zone="red" />
          <text x={c.x * S} y={(c.y - c.r) * S - 8 < 14 ? (c.y + c.r) * S + 18 : (c.y - c.r) * S - 8} textAnchor="middle" className={styles.mark}>{c.name}</text>
        </g>
      ))}
      {event && <circle cx={TOWN.event.x * S} cy={TOWN.event.y * S} r={TOWN.event.r * S} className={styles.ring} data-zone="red" data-new />}
      <rect x={(A.x - A.halfWide) * S} y={(A.y - A.halfHigh) * S} width={A.halfWide * 2 * S} height={A.halfHigh * 2 * S} rx="3" className={styles.solid} />
      <path d={`M${(A.x - A.halfWide) * S + 6} ${A.y * S} H${(A.x + A.halfWide) * S - 6}`} className={styles.dashes} />
      <text x={A.x * S} y={(A.y - A.halfHigh) * S - 8} textAnchor="middle" className={styles.mark}>Airport</text>
      {PLACES.map((p) => (
        <g key={p.id}>
          <circle cx={p.x * S} cy={p.y * S} r="5" className={styles.pin} />
          <text x={p.x * S} y={p.y * S + 40} textAnchor="middle" className={styles.mark}>{p.label}</text>
        </g>
      ))}
      <Drone at={[point.x * S, point.y * S]} zone={now.zone} size={0.8} />
      <g transform={`translate(20 ${TOWN.height * S - 18})`}>
        <path d={`M0 0 H${5 * S} M0 -5 V5 M${5 * S} -5 V5`} className={styles.string} data-solid />
        <text x={2.5 * S} y="-8" textAnchor="middle" className={styles.mark}>5 km</text>
      </g>
    </svg>
  )
}

const WHY = {
  closed: (r) => `${r.name}: closed for every drone, at every height.`,
  event: () => `The police closed this area for a big event. Such a red zone lasts up to ${TEMPORARY_HOURS} hours at a time.`,
  airport: (r) => (r.zone === 'red' ? `Only ${r.km.toFixed(1)}\u00a0km from the airport.` : `${r.km.toFixed(1)}\u00a0km from the airport. Ask air traffic control, even for one metre.`),
  low: (r) => `${r.km.toFixed(1)}\u00a0km from the airport. Free up to ${r.top}\u00a0m (${feet(r.top)}\u00a0ft).`,
  open: (r) => `${r.km.toFixed(1)}\u00a0km from the airport. Free up to ${r.top}\u00a0m (${feet(r.top)}\u00a0ft).`,
}

export default function ReadMap() {
  const [at, setAt] = useState(PLACES[0])
  const [events, setEvents] = useState([])
  const event = events.includes('event')
  const now = readMap(at, event)
  return (
    <Chapter id="map" kicker="Chapter 2 · The official map" title="Read the Digital Sky map" lead="The real colours are on one map only: the airspace map on Digital Sky, the website of the DGCA. It is free and you need no account to look at it. Practise here first, on a town that we invented.">
      <Scene
        name="Practice map"
        title="Where would you fly?"
        say={<><b className={styles.tag} data-zone={now.zone}>{ZONES[now.zone].name}</b> {WHY[now.why](now)}</>}
        picture={<Town at={at} event={event} onPick={setAt} />}
      >
        <Options label="Place" options={PLACES} value={at.id} onChange={(id) => setAt(PLACES.find((p) => p.id === id))} />
        <p className={styles.hint}>You can also press anywhere on the map.</p>
        <Toggles label="What happens today" options={[{ id: 'event', label: 'Big event at the stadium today', note: 'press to switch it on or off' }]} value={events} onToggle={() => setEvents(event ? [] : ['event'])} />
        <Missions
          missions={[
            { text: 'Find a place where 120 m is free.', done: now.top === 120, after: 'More than 12 km from the airport, and outside every closed place.' },
            { text: 'Find a place where only 60 m is free.', done: now.top === 60, after: 'Green, but between 8 and 12 km from the airport.' },
            { text: 'Close the stadium with a big event and stand in it.', done: now.why === 'event', after: 'Yesterday green, today red. That is why you look at the map on the day.' },
          ]}
        />
      </Scene>
      <div className={styles.wide} data-lesson="Open the real map">
        <h3>Now open the real map</h3>
        <ol className={styles.steps}>
          <li>Open the Digital Sky airspace map with the button below.</li>
          <li>Search for your place, or zoom in until you see your field.</li>
          <li>Press on the exact spot where you want to take off. Read the colour and the height.</li>
          <li>Look at the whole area of your flight, not only the take-off point. The strictest colour counts.</li>
          <li>Look for airports within 12 km, and for red areas that are marked for a short time.</li>
          <li>Save a picture of the map with the date.</li>
          <li>Look again on the day of the flight. The law asks for this every time (rule 21).</li>
        </ol>
        <a className={styles.button} href={MAP_LINK} target="_blank" rel="noreferrer">Open the Digital Sky map <ExternalLink size={18} aria-hidden="true" /></a>
        <p className={styles.hint}>The government runs this website. Its screens can look different from our words here.</p>
      </div>
      <div className={styles.wide} data-lesson="Why the map changes">
        <h3>Why the map changes</h3>
        <div className={styles.cards}>
          <article><h4>A lasting change</h4><p>The Central Government can give an area a new colour. The change starts seven days after the map was updated, or later (rule 23).</p></article>
          <article data-zone="red"><h4>A red zone for a few days</h4><p>A state government or the police can close an area at once, for up to {TEMPORARY_HOURS} hours at a time. An officer of the rank of Superintendent of Police or higher decides (rule 24).</p></article>
          <article data-zone="yellow"><h4>&quot;Nobody told me&quot;</h4><p>They try to inform registered owners within 5 km. If no message reaches you, you are still responsible. Looking at the map is your job (rule 24).</p></article>
        </div>
      </div>
    </Chapter>
  )
}
