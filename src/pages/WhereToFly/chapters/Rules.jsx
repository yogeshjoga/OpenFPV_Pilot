import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Scene, Toggles } from '@components/lesson/Scene.jsx'
import { Sort } from '@components/lesson/Sort.jsx'
import { Chapter } from '../../DroneHardware/parts.jsx'
import { CHECKED, MAX_PENALTY, REPORT_HOURS, TEMPORARY_HOURS, rupees } from '../rules.js'
import styles from '../WhereToFly.module.css'

// [rule, what it says in plain words]
const RULES = [
  { title: 'Who and what', list: [
    ['2', 'The rules are for everybody who owns, flies, sells, rents or repairs a drone in India. They are not for the armed forces.'],
    ['5', 'Five classes by weight, with battery and load: nano, micro, small, medium, large.'],
    ['6, 13', 'A drone needs a type certificate. Nano drones and model aircraft do not.'],
    ['14', 'A drone needs its own number (UIN) before it flies.'],
    ['17, 18', 'Sold, given away or lost? Report it with Form D‑3.'],
    ['31, 36', 'The pilot needs a certificate. Not for nano, and not for micro when it is not for business.'],
    ['44', 'Third-party insurance for every drone except nano.'],
  ] },
  { title: 'Before you take off', list: [
    ['21', 'Look at the Digital Sky map before every flight. This is a duty, not a tip.'],
    ['22', 'No flight in a red or yellow zone without permission. A green zone needs none.'],
    ['23', 'The colours can change, with at least seven days between the update and the start.'],
    ['24', `The state or the police can close an area for up to ${TEMPORARY_HOURS} hours at a time.`],
    ['12', 'The government can later order extra safety parts: no permission, no take-off; live tracking; an electronic fence. You then get at least six months.'],
  ] },
  { title: 'In the air', list: [
    ['26', 'Never put a person or a thing in danger.'],
    ['29', 'Every aircraft with people on board goes first. Stay away from all of them.'],
    ['27', 'No weapons, no explosives, no military goods.'],
    ['28', 'No dangerous goods, unless you follow the special rules for them.'],
  ] },
  { title: 'After an accident', list: [
    ['30', `Report it within ${REPORT_HOURS} hours on Digital Sky.`],
    ['3', 'It counts as an accident when a person dies or is badly hurt, or when the drone is badly damaged, lost or out of reach.'],
  ] },
  { title: 'If you break a rule', list: [
    ['50', `A penalty of up to ${rupees(MAX_PENALTY)}.`],
    ['49', 'Flying in a red or yellow zone without permission, or carrying weapons, is a police case. It cannot be settled with money.'],
    ['51, 52', 'Officers may inspect your drone and your papers. Do not stand in their way.'],
    ['53', 'Your certificates can be taken away.'],
  ] },
]

const ANSWERS = [{ id: 'free', label: 'Free' }, { id: 'atc', label: 'Ask air traffic control' }, { id: 'red', label: 'Closed' }]
const FLIGHTS = [
  { id: 'a', name: '30 m over a farm, 20 km from the airport, green on the map', right: 'free', why: 'Green, and below 120 m. Nobody to ask.' },
  { id: 'b', name: '100 m high, 10 km from the airport', right: 'atc', why: 'Between 8 and 12 km only 60 m is free.' },
  { id: 'c', name: '10 m high in a school field, 6 km from the airport', right: 'atc', why: 'From 5 to 8 km yellow starts at the ground.' },
  { id: 'd', name: 'A nano drone, 3 m high, inside a red zone', right: 'red', why: 'Red is closed for every drone at every height.' },
  { id: 'e', name: '150 m high over the same farm', right: 'atc', why: 'Above 120 m every green zone turns yellow.' },
  { id: 'f', name: 'Your usual green field. This morning the police marked it red for a visit', right: 'red', why: 'A short red zone is a real red zone.' },
]

const BEFORE = [
  { id: 'map', label: 'I looked at the map today' }, { id: 'height', label: 'I know my highest height' }, { id: 'yes', label: 'Green, or a yes in writing' }, { id: 'papers', label: 'Papers are with me' },
  { id: 'ground', label: 'The owner of the ground agreed' }, { id: 'people', label: 'No people or roads below' }, { id: 'friend', label: 'A friend watches the drone' }, { id: 'home', label: 'Failsafe tested, weather good' },
]

const SOURCES = [
  ['Drone Rules, 2021, with the 2023 change (Gazette text)', 'https://www.thc.nic.in/Central%20Governmental%20Rules/Drone%20Rules,%202021.pdf'],
  ['Change of 2022: from licence to certificate', 'https://www.civilaviation.gov.in/sites/default/files/2025-11/drone-amendment-rules-2022-dated-11-feb-2022.pdf'],
  ['Change of 2024: identity papers for the drone number', 'https://teamleaseregtech.com/updates/article/34741/drone-amendment-rules-2024/'],
  ['Government paper on the Drone Rules and the airspace map, January 2022', 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2022/jan/doc202212810701.pdf'],
  ['Government paper: which service moved to eGCA, February 2026', 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/feb/doc2026217793801.pdf'],
]

export default function Rules() {
  const [ticks, setTicks] = useState([])
  const left = BEFORE.length - ticks.length
  return (
    <Chapter id="rules" kicker="Chapter 5 · The law" title="All the rules in plain words" lead="The whole law for drones in India is short: the Drone Rules, 2021. Here is what it asks from you. The small number is the rule, so you can read the original.">
      <div className={styles.wide} data-lesson="Every rule that matters to you">
        <h3>Every rule that matters to you</h3>
        <div className={styles.law}>
          {RULES.map((g) => (
            <section key={g.title}>
              <h4>{g.title}</h4>
              <dl>{g.list.map(([rule, text]) => <div key={rule}><dt>Rule {rule}</dt><dd>{text}</dd></div>)}</dl>
            </section>
          ))}
        </div>
      </div>
      <Sort name="Free, ask, or closed?" title="Free, ask, or closed?" intro="Six flights. For each one: is the air free, do you ask air traffic control, or is it closed? Think only about the place, not about the papers." items={FLIGHTS} choices={ANSWERS} />
      <Scene
        name="Eight ticks before take-off"
        title="Eight ticks before take-off"
        say={left ? `${left} still open. Do not plug in the battery yet.` : 'All eight are done. Have a safe flight.'}
        picture={(
          <svg viewBox="0 0 400 400" role="img" aria-label={`${ticks.length} of ${BEFORE.length} done`} className={styles.dial}>
            <circle cx="200" cy="200" r="150" className={styles.track} />
            <circle cx="200" cy="200" r="150" pathLength={BEFORE.length} strokeDasharray={`${ticks.length} ${BEFORE.length}`} transform="rotate(-90 200 200)" className={styles.done} data-zone={left ? 'yellow' : 'green'} />
            <text x="200" y="205" textAnchor="middle" className={styles.big}>{ticks.length} of {BEFORE.length}</text>
            <text x="200" y="240" textAnchor="middle" className={styles.name}>{left ? 'stay on the ground' : 'ready to fly'}</text>
          </svg>
        )}
      >
        <Toggles label="Before take-off" options={BEFORE} value={ticks} onToggle={(id) => setTicks((now) => (now.includes(id) ? now.filter((t) => t !== id) : [...now, id]))} />
      </Scene>
      <div className={styles.wide} data-lesson="Where this comes from">
        <h3>Where this comes from</h3>
        <p>We read the law and wrote it in simple words on {CHECKED}. This is a lesson, not legal advice. A new drone law was published as a draft in September 2025. When we looked, it was not in force, but rules can change. Before a flight, only the Digital Sky map and the DGCA count.</p>
        <ul className={styles.sources}>{SOURCES.map(([name, href]) => <li key={href}><a href={href} target="_blank" rel="noreferrer">{name}</a></li>)}</ul>
        <p>Your video transmitter has a rule of its own: <Link to="/drone-hardware#radio">25 mW without a licence</Link>. You can also read the short <Link to="/blog/drone-rules-india">guide to the drone rules</Link>.</p>
      </div>
      <Check
        questions={[
          { ask: 'Who may allow a flight in a red zone?', options: ['The airport', 'The local police', 'The Central Government'], right: 2, hint: 'It is higher than the airport and the police.', why: 'Only the Central Government can open a red zone.' },
          { ask: 'Your field is 9 km from an airport and green. How high may you fly without asking?', options: ['60 m', '120 m', 'As high as you like'], right: 0, hint: 'Between 8 and 12 km there is a lower line.', why: 'From 8 to 12 km the free height is 60 m, or 200 ft.' },
          { ask: 'Does a nano drone have its own height limit?', options: ['Yes, 15 m', 'No, the zone decides'], right: 1, hint: 'Think of the five drones under one line.', why: 'The place decides the height. The weight decides the papers.' },
        ]}
        remember={['The place decides the height. The weight decides the papers.', 'Green: go up to 120 m, or 60 m from 8 to 12 km. Yellow: ask. Red: no.', 'Look at the Digital Sky map on the day of every flight.', 'No answer is not a yes.']}
      />
    </Chapter>
  )
}
