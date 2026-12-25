import { useState } from 'react'
import PageWrapper from '@components/layout/PageWrapper'
import LessonPage from '@components/lesson/LessonPage.jsx'
import { Check, Options, Scene, Story } from '@components/lesson/Scene.jsx'
import { Pictures } from '@components/lesson/Pictures.jsx'
import { Photo } from '@components/lesson/Photo.jsx'
import { photoShot } from '@components/lesson/photoShot.jsx'
import { Sort } from '@components/lesson/Sort.jsx'
import useDocumentMeta from '@lib/useDocumentMeta'
import { ART } from '@config/academy'
import { Chapter, Slider } from '../DroneHardware/parts.jsx'
import styles from './Prerequisites.module.css'

/* ---- 1. what is a robot ---- */

const LOOP = [
  { id: 'sense', label: '1. Sense', say: 'First it feels the world. A drone has a tiny gyro that notices every small tilt, thousands of times a second.', words: ['Gyro', 'Camera', 'GPS'] },
  { id: 'think', label: '2. Think', say: 'Then a small computer decides. "I am leaning left and nobody asked for that. The left side needs more push."', words: ['Flight controller'] },
  { id: 'act', label: '3. Act', say: 'Then it does something. The left motors speed up and the drone comes level. And it starts again from the beginning.', words: ['Motors', 'Propellers'] },
]

function LoopPicture({ at }) {
  const spots = [[250, 130], [750, 130], [500, 390]]
  return (
    <svg viewBox="0 0 1000 520" role="img" aria-label="A circle of three steps: sense, think, act, and back to sense">
      <defs><marker id="pre-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" className={styles.head} /></marker></defs>
      <path d="M368 105 C440 78 560 78 630 105" className={styles.arrow} markerEnd="url(#pre-head)" />
      <path d="M742 240 C730 300 690 345 632 372" className={styles.arrow} markerEnd="url(#pre-head)" />
      <path d="M368 372 C310 345 270 300 258 244" className={styles.arrow} markerEnd="url(#pre-head)" />
      {LOOP.map((l, i) => (
        <g key={l.id} transform={`translate(${spots[i][0]} ${spots[i][1]})`} className={styles.node} data-on={i === at || undefined}>
          <circle r="104" />
          <text y={l.words.length > 1 ? -22 : 0}>{l.label.slice(3)}</text>
          {l.words.map((w, k) => <text key={w} y={(l.words.length > 1 ? 16 : 38) + k * 27} className={styles.small}>{w}</text>)}
        </g>
      ))}
    </svg>
  )
}

const ROBOT = [{ id: 'yes', label: 'Robot' }, { id: 'no', label: 'Not a robot' }]
const THINGS = [
  { id: 'fan', name: 'A ceiling fan', right: 'no', why: 'It turns, but it senses nothing and decides nothing.' },
  { id: 'vacuum', name: 'A cleaner that drives around your room by itself', right: 'yes', why: 'It feels the walls, plans a path and drives.' },
  { id: 'toy', name: 'A simple remote-control toy car', right: 'no', why: 'It only obeys your buttons. It does not know what is around it.' },
  { id: 'arm', name: 'An arm that welds cars in a factory', right: 'yes', why: 'It measures its own joints and corrects them as it moves.' },
  { id: 'fpv', name: 'An FPV drone with you on the sticks', right: 'yes', why: 'You choose where to go, but its own computer keeps it steady thousands of times a second.' },
]

function Robots() {
  const [at, setAt] = useState('sense')
  const step = LOOP.findIndex((l) => l.id === at)
  return (
    <Chapter id="robots" kicker="Chapter 1 · The idea" title="What is a robot?" lead="A drone is a flying robot. So before we talk about drones, learn the one idea that every robot shares.">
      <Scene name="Sense, think, act" title="Sense, think, act" say={LOOP[step].say} picture={<LoopPicture at={step} />}>
        <Options label="Step of the loop" options={LOOP} value={at} onChange={setAt} />
      </Scene>
      <Sort name="Robot or not?" title="Robot or not?" intro="Ask three questions: does it sense, does it decide, does it act?" items={THINGS} choices={ROBOT} />
    </Chapter>
  )
}

/* ---- 2. where robots work ---- */

const PLACES = [
  { id: 'arm', name: 'In the factory', title: 'On land, bolted to the floor', note: 'Factory robot', alt: 'Robot arms at work in a factory', say: 'The most common robots do not travel at all. Arms weld, paint and lift the same thing all day without getting tired.' },
  { id: 'dog', name: 'On land', title: 'On land, on legs or wheels', note: 'Walking robot', alt: 'A four-legged walking robot', say: 'Robots with wheels are simple and fast. Robots with legs climb stairs and cross rubble where wheels get stuck.' },
  { id: 'usv', name: 'On the water', title: 'On the water, with no captain', note: 'Saildrone, a robot boat', alt: 'An orange robot sailing boat on the sea', say: 'This boat has nobody on board. The wind pushes it, sunlight powers its instruments, and it measures the sea for months.' },
  { id: 'rov', name: 'Under the water', title: 'Under the water', note: 'Underwater robot', alt: 'An underwater robot', say: 'Radio waves hardly pass through sea water. So a deep-sea robot is steered through a long cable, or it must find its own way.' },
  { id: 'globalhawk', name: 'High in the sky', title: 'High in the sky', note: 'RQ-4 Global Hawk', alt: 'A large white unmanned aircraft in flight', say: 'This aircraft flies far above passenger jets and stays up for more than a day. The crew sits on the ground and works in shifts.' },
  { id: 'space', name: 'In space', title: 'In orbit around the Earth', note: 'Canadarm2 on the space station', alt: 'The robot arm of the space station above the Earth', say: 'The arm of the space station is over 17 metres long. It catches cargo ships and carries astronauts outside.' },
  { id: 'moon', name: 'On the Moon', title: 'On the Moon, from India', note: 'Pragyan, Chandrayaan-3', alt: 'The Pragyan rover on the surface of the Moon', say: 'In August 2023 the rover Pragyan rolled out near the Moon\'s south pole. A radio signal takes more than a second to reach it, so it drove slowly and carefully.' },
  { id: 'mars', name: 'On Mars', title: 'On Mars, and flying there', note: 'Ingenuity, the Mars helicopter', alt: 'The small Ingenuity helicopter standing on Mars', say: 'In April 2021 this little helicopter became the first aircraft to fly on another planet. The signal needs many minutes, so nobody could steer it live. It flew by itself, 72 times.' },
]

function Places() {
  const [at, setAt] = useState(0)
  return (
    <Chapter id="places" kicker="Chapter 2 · The places" title="Robots everywhere" lead="Land, water, underwater, air, space, the Moon and Mars. The place decides the shape of the robot. Scroll and travel outwards.">
      <Story
        onStep={setAt}
        picture={<Pictures at={at} shots={PLACES.map((p) => photoShot(p.id, p.alt, p.note))} />}
        steps={PLACES.map((p) => ({ id: p.id, name: p.name, title: p.title, say: p.say }))}
      />
      <div className={styles.table} data-lesson="Their names">
        <h3>What they are called</h3>
        <table>
          <thead><tr><th scope="col">Where it works</th><th scope="col">Short name</th><th scope="col">In full</th></tr></thead>
          <tbody>
            {[['On land', 'UGV', 'Unmanned ground vehicle'], ['On the water', 'USV', 'Unmanned surface vessel'], ['Under the water, on a cable', 'ROV', 'Remotely operated vehicle'], ['Under the water, on its own', 'AUV', 'Autonomous underwater vehicle'], ['In the air', 'UAV', 'Unmanned aerial vehicle: a drone'], ['In the air, with everything it needs', 'UAS', 'Unmanned aircraft system: drone, radio and ground equipment'], ['On the Moon or Mars', 'Rover', 'A robot car for another world']].map(([where, short, full]) => <tr key={short}><th scope="row">{where}</th><td><b>{short}</b></td><td>{full}</td></tr>)}
          </tbody>
        </table>
      </div>
    </Chapter>
  )
}

/* ---- 3. manned and unmanned ---- */

const WHO = [
  { id: 'remote', label: 'By remote', say: 'A person moves everything, only from outside. If the radio link breaks, the machine must have a plan: hover, land or come home.', person: 1 },
  { id: 'helped', label: 'With help', say: 'The person says "go there" and the machine handles the balance, the wind and the height. Most drones today work like this.', person: 0.55 },
  { id: 'auto', label: 'By itself', say: 'It gets a job, not directions. It finds the way, avoids trouble and decides on its own. A person still sets the rules and watches.', person: 0.15 },
]

function WhoPicture({ at }) {
  const level = WHO.find((w) => w.id === at)
  return (
    <svg viewBox="0 0 1000 300" role="img" aria-label={`Share of the work done by the person and by the machine: ${level.label}`}>
      <text x="40" y="60" className={styles.word}>Decided by the person</text>
      <text x="960" y="60" className={styles.word} textAnchor="end">by the machine</text>
      <rect x="40" y="90" width="920" height="90" rx="14" className={styles.machine} />
      <rect x="40" y="90" width={920 * level.person - (level.person === 1 ? 60 : 0)} height="90" rx="14" className={styles.person} />
      <text x="500" y="240" textAnchor="middle" className={styles.word}>{level.label}</text>
    </svg>
  )
}

const MANNED = [{ id: 'manned', label: 'Manned' }, { id: 'unmanned', label: 'Unmanned' }]
const CRAFT = [
  { id: 'plane', name: 'A passenger plane on autopilot', right: 'manned', why: 'The autopilot helps, but the pilots are on board and responsible.' },
  { id: 'reaper', name: 'A drone flown by a crew in another country', right: 'unmanned', why: 'It has a crew, but nobody sits in the aircraft. That is what the word means.' },
  { id: 'fpv', name: 'Your FPV drone', right: 'unmanned', why: 'You see from inside it, but you stand on the ground.' },
  { id: 'taxi', name: 'An air taxi with a pilot and four passengers', right: 'manned', why: 'It looks like a big drone, but people are inside.' },
  { id: 'rover', name: 'A rover on the Moon', right: 'unmanned', why: 'The team is on Earth, almost 400,000 kilometres away.' },
]

function Manned() {
  const [who, setWho] = useState('remote')
  return (
    <Chapter id="manned" kicker="Chapter 3 · Who is inside?" title="Manned and unmanned" lead="Manned means a person is on board. Unmanned means nobody is on board, and that changes everything: the size, the risk and the places it can go. You will also hear the words crewed and uncrewed.">
      <div className={styles.pairs} data-lesson="Two of each">
        <h3>The same job, with and without a person inside</h3>
        <div>
          <Photo id="tejas" alt="A HAL Tejas fighter aircraft"><h4>Manned: HAL Tejas</h4>The pilot sits in the aircraft, so it needs a cockpit, a seat that saves the pilot, and air to breathe.</Photo>
          <Photo id="mq9" alt="An MQ-9 Reaper, an unmanned aircraft, on a runway"><h4>Unmanned: MQ-9 Reaper</h4>No cockpit. The space and weight go into fuel, so it can stay up for about a day.</Photo>
          <Photo id="manheli" alt="A Dhruv helicopter of the Indian Coast Guard"><h4>Manned: HAL Dhruv</h4>Carries people and rescues them. Every flight also puts its crew at risk.</Photo>
          <Photo id="heli" alt="An unmanned helicopter"><h4>Unmanned: Yamaha RMAX</h4>The same way of flying, only smaller. This one measures radiation in Japan, where no crew should go.</Photo>
        </div>
      </div>
      <Sort name="Manned or unmanned?" title="Manned or unmanned?" intro="Only one question matters: is a person on board?" items={CRAFT} choices={MANNED} />
      <Scene name="Who decides?" title="Nobody inside. So who decides?" say={WHO.find((w) => w.id === who).say} picture={<WhoPicture at={who} />}>
        <Options label="Who decides" options={WHO} value={who} onChange={setWho} />
      </Scene>
    </Chapter>
  )
}

/* ---- 4. kinds of drones ---- */

const KINDS = [
  { id: 'multi', label: 'Multirotor', photo: 'racer', alt: 'A small racing drone with four propellers', say: 'Four or more propellers point up. It can stop in the air and turn on the spot, but the motors must carry the whole weight all the time.', facts: ['Yes', 'Minutes', 'No'] },
  { id: 'fixed', label: 'Fixed wing', photo: 'fixed', alt: 'A drone shaped like an aeroplane', say: 'It has wings, like an aeroplane. The wings carry the weight, so it flies far on little energy. But it can never stand still.', facts: ['No', 'Hours', 'Often, or a catapult'] },
  { id: 'heli', label: 'Helicopter', photo: 'heli', alt: 'An unmanned helicopter', say: 'One big rotor instead of many small ones. A large slow rotor uses less power, but its mechanics are harder to build and look after.', facts: ['Yes', 'An hour or more', 'No'] },
  { id: 'vtol', label: 'VTOL', photo: 'vtol', alt: 'A winged drone standing on its tail in the snow, ready to take off', say: 'Vertical take-off and landing. The one in the photo stands on its tail, rises straight up, then tips over and flies on its wings. The best of both, and the hardest to control.', facts: ['Yes', 'An hour or more', 'No'] },
]

const CLASSES = [
  { max: 250, name: 'Nano', like: 'a tiny whoop' }, { max: 2000, name: 'Micro', like: 'most 5-inch FPV and camera drones' }, { max: 25000, name: 'Small', like: 'a cinema or mapping drone' },
  { max: 150000, name: 'Medium', like: 'a large farm drone' }, { max: Infinity, name: 'Large', like: 'a cargo or military aircraft' },
]
const WEIGHTS = [50, 100, 200, 250, 400, 700, 1000, 2000, 3000, 7000, 15000, 25000, 40000, 90000, 150000, 200000, 600000]
const weigh = (g) => (g < 1000 ? `${g} g` : `${(g / 1000).toLocaleString('en-IN')} kg`)

function ClassPicture({ grams }) {
  const at = CLASSES.findIndex((c) => grams <= c.max)
  return (
    <svg viewBox="0 0 1000 380" role="img" aria-label={`${weigh(grams)} is in the ${CLASSES[at].name} class`}>
      {CLASSES.map((c, i) => {
        const x = 110 + i * 195; const r = 22 + i * 11; const arm = r * 0.72
        return (
          <g key={c.name} className={styles.class} data-on={i === at || undefined}>
            <g transform={`translate(${x} 170)`}>
              <path d={`M${-arm} ${-arm} L${arm} ${arm} M${arm} ${-arm} L${-arm} ${arm}`} />
              {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => <circle key={`${a}${b}`} cx={a * arm} cy={b * arm} r={r * 0.52} />)}
              <rect x={-r * 0.24} y={-r * 0.4} width={r * 0.48} height={r * 0.8} rx="5" />
            </g>
            <text x={x} y="318">{c.name}</text>
            <text x={x} y="350" className={styles.small}>{['up to 250 g', 'up to 2 kg', 'up to 25 kg', 'up to 150 kg', 'over 150 kg'][i]}</text>
          </g>
        )
      })}
    </svg>
  )
}

function Kinds() {
  const [id, setId] = useState('multi')
  const [w, setW] = useState(5)
  const kind = KINDS.find((k) => k.id === id)
  const grams = WEIGHTS[w]
  const group = CLASSES.find((c) => grams <= c.max)
  return (
    <Chapter id="kinds" kicker="Chapter 4 · The shapes" title="Kinds of drones" lead="Every drone answers one question in its own way: how do I stay in the air?">
      <Scene name="Four ways to fly" title="Four ways to stay in the air" say={kind.say} picture={<Photo key={id} id={kind.photo} alt={kind.alt} shape="16 / 10" />}>
        <Options label="Kind of drone" options={KINDS} value={id} onChange={setId} />
        <dl className={styles.facts}>
          {['Can it hover?', 'How long does it fly?', 'Needs a runway?'].map((q, i) => <div key={q}><dt>{q}</dt><dd>{kind.facts[i]}</dd></div>)}
        </dl>
      </Scene>
      <Scene
        name="How heavy is it?"
        title="In India, weight decides the class"
        say={<><b>{weigh(grams)}</b> is a <b>{group.name}</b> drone, for example {group.like}. The heavier the class, the stricter the rules.</>}
        picture={<ClassPicture grams={grams} />}
        moreLabel="Where do these classes come from?"
        more={<p>From the Drone Rules, 2021, of the Government of India. The weight counts with everything on board: battery, camera and load. Rules change, so read the current ones on the Digital Sky website before you fly outdoors.</p>}
      >
        <Slider label="Weight with everything on board" value={w} min={0} max={WEIGHTS.length - 1} step={1} onChange={setW} format={(v) => weigh(WEIGHTS[v])} />
      </Scene>
    </Chapter>
  )
}

/* ---- 5. what they do ---- */

const JOBS = [
  { id: 'cinewhoop', name: 'Cinewhoop', alt: 'A small drone with guards around its propellers', text: 'Guards around the propellers, a small camera on top. It films close to people and flies through doors and rooms.', job: 'Film a wedding dance, close to the guests' },
  { id: 'camera', name: 'Camera drone', alt: 'A folding camera drone', text: 'Holds its place by itself and keeps the picture level. For travel films, houses and inspections.', job: 'Take calm photos of a house for sale' },
  { id: 'cinema', name: 'Cinema drone', alt: 'A large drone carrying a cinema camera', text: 'Cinematography at full size: a big stabilised camera, often with one person flying and another one filming.', job: 'Film a car chase for a feature film' },
  { id: 'racer', name: 'Racing drone', alt: 'A racing drone with orange propellers', text: 'As light and strong as possible. No GPS, no extras. Only speed and a good pilot.', job: 'Win a lap between gates' },
  { id: 'agri', name: 'Farm drone', alt: 'A large farm drone', text: 'Carries a tank and sprays a field evenly. The farmer does not have to walk through the spray.', job: 'Spray two acres of rice' },
  { id: 'volodrone', name: 'Heavy-lift drone', alt: 'The VoloDrone, a large cargo drone with many propellers', text: 'Built around its load. Many propellers share the weight, so that one failed motor does not bring it down. This one was designed to carry about 200 kilograms.', job: 'Lift building material to a mountain hut' },
  { id: 'delivery', name: 'Delivery drone', alt: 'A woman taking a parcel from a delivery drone', text: 'Carries small, urgent loads. In Rwanda, winged delivery drones have brought blood to hospitals since 2016.', job: 'Bring blood to a hospital across the hills' },
  { id: 'evtol', name: 'eVTOL: electric air taxi', alt: 'An electric aircraft that takes off vertically', text: 'Electric vertical take-off and landing. The same idea as a drone, big enough for people. This one seats two and has no pilot on board; others carry a pilot.', job: 'Carry two people across a crowded city' },
]

function Jobs() {
  const [job, setJob] = useState(1)
  const [pick, setPick] = useState(null)
  const asked = [0, 4, 5, 6, 3][job % 5]
  const right = JOBS[asked]
  const options = [right, JOBS[(asked + 2) % 8], JOBS[(asked + 5) % 8]].sort((a, b) => a.name.localeCompare(b.name)).map((j) => ({ id: j.id, label: j.name }))
  return (
    <Chapter id="jobs" kicker="Chapter 5 · The work" title="What drones do" lead="Cinewhoop, cinema drone, heavy lift: the names sound strange until you have seen one. Look at the photos first, then read.">
      <div className={styles.wall} data-lesson="Eight jobs, eight drones">
        {JOBS.map((j) => <Photo key={j.id} id={j.id} alt={j.alt}><h3>{j.name}</h3>{j.text}</Photo>)}
      </div>
      <Scene
        name="Pick the right drone"
        title="Pick the right drone"
        say={<>The job: <b>{right.job}.</b> {pick && (pick === right.id ? 'Yes, that is the one.' : 'It could try, but another one does it better.')}</>}
        picture={pick === right.id ? <Photo key={right.id} id={right.id} alt={right.alt} shape="16 / 10" /> : <img className={styles.plain} src={ART('heavy_lift')} alt="" loading="lazy" />}
      >
        <Options label="Which drone?" options={options} value={pick} onChange={setPick} answer={right.id} />
        {pick === right.id && <button type="button" className={styles.next} onClick={() => { setPick(null); setJob(job + 1) }}>Another job</button>}
      </Scene>
    </Chapter>
  )
}

/* ---- 6. defence ---- */

const DEFENCE = [
  { id: 'mq9', name: 'MQ-9 Reaper', title: 'MQ-9 Reaper, United States', alt: 'An MQ-9 Reaper on a runway', say: 'A large unmanned aircraft with a wingspan of 20 metres. A pilot and a camera operator fly it from a ground station, through a satellite link. India has ordered a version called MQ-9B.' },
  { id: 'tb2', name: 'Bayraktar TB2', title: 'Bayraktar TB2, Turkey', alt: 'A Bayraktar TB2 unmanned aircraft', say: 'Smaller and cheaper, with a wingspan of 12 metres. It can watch an area for about a day.' },
  { id: 'heron', name: 'Heron', title: 'Heron, Israel', alt: 'An IAI Heron unmanned aircraft', say: 'Made to stay up and watch for a very long time. The Indian forces use it along borders and coasts.' },
  { id: 'tapas', name: 'TAPAS, or Rustom-2', title: 'TAPAS, India', alt: 'The Rustom-2 unmanned aircraft of DRDO in flight', say: 'Developed in India by DRDO, first under the name Rustom-2. Long wings and two engines, made to watch from above for many hours.' },
  { id: 'nishant', name: 'Nishant', title: 'Nishant, India', alt: 'The Nishant unmanned aircraft on its launcher truck', say: 'No wheels at all. It was shot into the air from a launcher on a truck and came down on a parachute. Its job was to look, for the Indian Army.' },
  { id: 'lakshya', name: 'Lakshya', title: 'Lakshya, India', alt: 'The Lakshya target drone on its launcher', say: 'A drone that is meant to be shot at. It plays the enemy, so that pilots and gunners can train on something that really flies.' },
  { id: 'brahmos', name: 'BrahMos is a missile', title: 'BrahMos: a missile, not a drone', alt: 'A BrahMos cruise missile', say: 'Developed by India and Russia. It flies at almost three times the speed of sound. Nobody is on board, so it is unmanned, but it flies only once and does not come back. That makes it a cruise missile.' },
]

function Defence() {
  const [at, setAt] = useState(0)
  return (
    <Chapter id="defence" kicker="Chapter 6 · In uniform" title="Drones and defence" lead="Much of drone technology began in the military. You do not need it to fly FPV, but you should know the names, and the difference between a drone and a missile.">
      <Story
        onStep={setAt}
        picture={<Pictures at={at} shots={DEFENCE.map((d) => photoShot(d.id, d.alt, d.name.replace(' is a missile', '')))} />}
        steps={DEFENCE.map((d) => ({ id: d.id, name: d.name, title: d.title, say: d.say }))}
      />
      <div className={styles.table} data-lesson="Drone or missile?">
        <h3>What makes a drone a drone?</h3>
        <table>
          <thead><tr><th scope="col">Question</th><th scope="col">Unmanned aircraft</th><th scope="col">Cruise missile</th></tr></thead>
          <tbody>
            {[['Is anyone on board?', 'No', 'No'], ['Does it come back?', 'Yes, it lands and flies again', 'No, it is used once'], ['How fast?', 'Mostly slow, to stay up long', 'Fast, some faster than sound'], ['What is it for?', 'Watching, carrying, measuring, and some carry weapons', 'Only a weapon']].map(([q, a, b]) => <tr key={q}><th scope="row">{q}</th><td>{a}</td><td>{b}</td></tr>)}
          </tbody>
        </table>
        <p>Some weapons sit in between: small one-way drones that can circle first and are then used once.</p>
      </div>
      <Check
        questions={[
          { ask: 'What three things does every robot do?', options: ['Fly, land, charge', 'Sense, think, act', 'Look, talk, walk'], right: 1, hint: 'Think of the circle in chapter 1.', why: 'It senses the world, decides, acts, and starts again.' },
          { ask: 'You must map a village for three hours without a break. Which kind?', options: ['Multirotor', 'Fixed wing'], right: 1, hint: 'Which one lets its wings carry the weight?', why: 'Wings carry the weight for little energy, so it stays up much longer.' },
          { ask: 'BrahMos has no pilot on board. Is it a drone?', options: ['Yes', 'No, a cruise missile'], right: 1, hint: 'Does it come back?', why: 'It flies once and does not return.' },
        ]}
        remember={['A drone is a flying robot: it senses, thinks and acts.', 'Unmanned means nobody on board, not nobody in charge.', 'The job decides the shape of the drone.']}
      />
    </Chapter>
  )
}

const CHAPTERS = [
  { id: 'robots', title: 'What is a robot?', Body: Robots },
  { id: 'places', title: 'Robots everywhere', Body: Places },
  { id: 'manned', title: 'Manned and unmanned', Body: Manned },
  { id: 'kinds', title: 'Kinds of drones', Body: Kinds },
  { id: 'jobs', title: 'What drones do', Body: Jobs },
  { id: 'defence', title: 'Drones and defence', Body: Defence },
]

export default function Prerequisites() {
  useDocumentMeta('Robots and Drones for Beginners: Types, Uses, Manned and Unmanned | EGIRE Robotics', 'The first step into drone technology: what a robot is, robots on land, at sea, in the air and in space, manned and unmanned, and every kind of drone in real photos. Free with sign-in.')
  return (
    <PageWrapper quiet>
      <LessonPage course="Prerequisites: robots and drones" chapters={CHAPTERS} note="The photos are real and free to reuse. Press the name under a photo to see who took it and its licence. The makers shown have no link with EGIRE Robotics." />
    </PageWrapper>
  )
}
