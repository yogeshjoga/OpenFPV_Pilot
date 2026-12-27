import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageWrapper from '@components/layout/PageWrapper'
import LessonPage from '@components/lesson/LessonPage.jsx'
import { Check, Options, Scene } from '@components/lesson/Scene.jsx'
import { Labelled } from '@components/lesson/Pictures.jsx'
import useDocumentMeta from '@lib/useDocumentMeta'
import { ART } from '@config/academy'
import { Chapter } from '../DroneHardware/parts.jsx'
import { AntennaLab, Journey, RangeLab, TelemetryLab } from './labs.jsx'
import { KINDS, LINKS, MAKER, RADIOS, READ_ON, USES, radio } from './radios.js'
import styles from './RadioControllers.module.css'

// the real height of each picture file, all 900 wide, and the names around them (see Labelled in Pictures.jsx)
const HEIGHTS = { rg_small: 655, rg_full: 665, rg_large: 672, rg_pistol: 997, rg_module: 784, rg_thumb: 612, rg_pinch: 600, rg_carhold: 704 }
const LABELS = {
  rg_full: [
    { span: [0, 32], from: 14, to: [23, 29], text: 'Throttle and yaw' },
    { span: [33, 52], from: 42, to: [41.6, 5], text: 'Antenna' },
    { span: [53, 78], from: 62, to: [67, 17], text: 'Pitch and roll' },
    { span: [80, 100], from: 88, to: [77.5, 8], text: 'Switches' },
    { row: 'bottom', span: [24, 52], from: 38, to: [44, 65], text: 'Screen' },
    { row: 'bottom', span: [62, 90], from: 76, to: [71, 49.5], text: 'Trims' },
  ],
  rg_pistol: [
    { span: [0, 40], from: 24, to: [27, 25], text: 'Screen' },
    { span: [42, 62], to: [58, 3], text: 'Antenna' },
    { span: [66, 100], to: [77, 21], text: 'Wheel: steering' },
    { row: 'bottom', span: [11, 49], from: 30, to: [45.5, 68], text: 'Grip' },
    { row: 'bottom', span: [58, 100], from: 78, to: [57.5, 50], text: 'Trigger: go and brake' },
  ],
  rg_module: [
    { span: [0, 40], from: 24, to: [35, 9], text: 'Its own antenna' },
    { span: [56, 100], from: 70, to: [58, 13], text: 'Module slides in' },
    { row: 'bottom', span: [8, 48], from: 28, to: [45, 40], text: 'Open bay' },
    { row: 'bottom', span: [52, 96], from: 74, to: [66, 55], text: 'Battery cover' },
  ],
  rg_thumb: [
    { span: [0, 34], from: 20, to: [36, 8], text: 'Thumb end on the stick' },
    { span: [64, 100], from: 82, to: [67.5, 13], text: 'Finger near a switch' },
    { row: 'bottom', span: [32, 68], from: 56, to: [71, 36], text: 'Palm presses the side' },
  ],
  rg_pinch: [
    { span: [0, 36], from: 20, to: [36.5, 12], text: 'Thumb from one side' },
    { span: [62, 100], from: 80, to: [65, 5], text: 'First finger from the other' },
    { row: 'bottom', span: [32, 68], from: 56, to: [71, 36], text: 'Palms carry the weight' },
  ],
  rg_carhold: [
    { span: [0, 36], from: 10, to: [22.5, 40], text: 'First finger on the trigger, in front' },
    { span: [50, 100], from: 64, to: [47, 18], text: 'Thumb and fingers turn the wheel' },
    { row: 'bottom', span: [22, 64], from: 43, to: [36.5, 46.5], text: 'Other fingers hold the grip' },
  ],
}

function Picture({ id, alt }) {
  return <Labelled key={id} src={ART(id)} width={900} height={HEIGHTS[id]} alt={alt} labels={LABELS[id]} />
}

/* ---- 1. what a radio does ---- */

const PARTS = [
  ['Two sticks', 'The left one is height and turning, the right one leans the model. This layout is called Mode 2, and most drone pilots use it.'],
  ['Switches', 'Arm the motors, change the flight mode, sound the beeper. You choose what each one does.'],
  ['Trims', 'Small buttons that nudge a stick\'s middle. Useful on planes. On a drone, leave them in the middle.'],
  ['Screen', 'Model name, battery and the numbers that come back from the model.'],
  ['Antenna', 'Sends your commands and hears the answers. Never switch a radio on without it.'],
]

function What() {
  return (
    <Chapter id="what" kicker="Chapter 1 · The basics" title="What a radio controller does" lead="It turns the moves of your fingers into radio messages, and the model does what they say. Everything else on a radio exists to make that safe, quick and comfortable.">
      <Scene
        name="Parts of a radio"
        title="Get to know the front"
        say="Every radio with sticks has these parts, whatever its brand or price."
        picture={<Picture id="rg_full" alt="A full-size radio controller with two sticks, switches at the top corners, a colour screen and a folding antenna" />}
      >
        <ul className={styles.list}>{PARTS.map(([name, text]) => <li key={name}><b>{name}.</b> {text}</li>)}</ul>
      </Scene>
      <Journey />
    </Chapter>
  )
}

/* ---- 2. kinds, and which one for what ---- */

function Kinds() {
  const [id, setId] = useState('small')
  const kind = KINDS.find((k) => k.id === id)
  return (
    <Scene name="Four kinds of radio" title={kind.name} say={kind.says} picture={<Picture id={kind.art} alt={`${kind.name}. ${kind.says}`} />}>
      <Options label="Kind of radio" options={KINDS} value={id} onChange={setId} />
      <dl className={styles.facts}>
        <div><dt>Good for</dt><dd>{kind.good}</dd></div>
        <div><dt>Not so good</dt><dd>{kind.less}</dd></div>
      </dl>
    </Scene>
  )
}

function Finder() {
  const [id, setId] = useState('drone')
  const use = USES.find((u) => u.id === id)
  const [first, other] = [radio(use.first), radio(use.other)]
  return (
    <div className={styles.finder} data-lesson="Find your radio">
      <div className={styles.ask}>
        <h3>What do you want to control?</h3>
        <p>Choose one. The answer changes the radio, the link and the number of channels. One channel is one thing you can move or switch.</p>
        <Options label="What do you want to control?" options={USES} value={id} onChange={setId} />
      </div>
      <div className={styles.answer} aria-live="polite">
        <img src={ART(KINDS.find((k) => k.id === first.size).art)} alt="" width="900" height={HEIGHTS[KINDS.find((k) => k.id === first.size).art]} loading="lazy" />
        <div>
          <p className={styles.pickLabel}>We would pick</p>
          <h4>RadioMaster {first.name}</h4>
          <p>{use.why}</p>
          <dl className={styles.facts}>
            <div><dt>Also good</dt><dd>RadioMaster {other.name}: {other.best[0].toLowerCase() + other.best.slice(1)}</dd></div>
            <div><dt>Channels</dt><dd>{use.channels}</dd></div>
            <div><dt>Link</dt><dd>{use.link}</dd></div>
            <div><dt>In the model</dt><dd>{use.receiver}</dd></div>
          </dl>
        </div>
      </div>
    </div>
  )
}

function Which() {
  return (
    <Chapter id="kinds" kicker="Chapter 2 · The kinds" title="Which kind of radio for what?" lead="A car wants a wheel, a drone wants two sticks. Start with what you want to control, and most of the choice is already made.">
      <Kinds />
      <Finder />
    </Chapter>
  )
}

/* ---- 3. the RadioMaster family ---- */

const PICKS = [
  { id: 'tx15', title: 'Best for most students', why: 'Full-size sticks, a colour touch screen you can read in the sun, a quick link inside and a bay for a module later. You will not outgrow it.' },
  { id: 'pocket', title: 'Best when money is tight', why: 'The same link and the same software for less than half the price. Plug it into a simulator today and fly a real drone with it later.' },
  { id: 'mt12', title: 'Best for cars and boats', why: 'A wheel, a trigger and ten controls. Choose the 4-in-1 version if your car already has a receiver of another brand.' },
  { id: 'tx16s3', title: 'Best for long range', why: 'Two bands at the same time, the largest screen, and the most switches for big and complicated models.' },
]
const SORTS = [{ id: 'price', label: 'Price' }, { id: 'weight', label: 'Weight' }]

function Family() {
  const [kind, setKind] = useState('all')
  const [sort, setSort] = useState('price')
  const list = RADIOS.filter((r) => kind === 'all' || r.size === kind).sort((a, b) => a[sort] - b[sort])
  return (
    <Chapter id="radiomaster" kicker="Chapter 3 · RadioMaster" title="The RadioMaster family, side by side" lead="RadioMaster makes radios in every size, and most of them run EdgeTX, a free and open system. Learn one and you know them all. Here is which one we would buy, and why.">
      <div className={styles.picks} data-lesson="Which one should I buy?">
        {PICKS.map((p) => {
          const r = radio(p.id)
          return (
            <article key={p.id}>
              <p className={styles.pickLabel}>{p.title}</p>
              <h3>{r.name}</h3>
              <p>{p.why}</p>
              <p className={styles.price}>${r.price.toFixed(2)} <small>on the maker&apos;s page</small></p>
            </article>
          )
        })}
      </div>
      <div className={styles.compare} data-lesson="Compare all eight">
        <h3>Compare all eight</h3>
        <div className={styles.filters}>
          <Options label="Kind" options={[{ id: 'all', label: 'All' }, ...KINDS.map(({ id, label }) => ({ id, label }))]} value={kind} onChange={setKind} />
          <Options label="Sort by" options={SORTS.map((s) => ({ ...s, label: `By ${s.label.toLowerCase()}` }))} value={sort} onChange={setSort} />
        </div>
        <div className={styles.tableBox} tabIndex={0} role="region" aria-label="Comparison of eight radios">
          <table>
            <thead><tr><th scope="col">Radio</th><th scope="col">Best for</th><th scope="col">Link inside</th><th scope="col">Screen</th><th scope="col">Module bay</th><th scope="col">Weight</th><th scope="col">Price</th></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}><th scope="row">{r.name}</th><td>{r.best}</td><td>{r.link}</td><td>{r.screen}</td><td>{r.bay ?? 'None listed'}</td><td>{r.weight} g</td><td>${r.price.toFixed(2)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.note}>
          Read on the maker&apos;s own pages on {READ_ON}: US dollars, without shipping, customs or batteries. Prices, versions and stock change, so look before you buy. The pictures in this lesson are our own drawings of each kind, not photos of these products.{' '}
          <a href={MAKER} target="_blank" rel="noreferrer">See the radios at RadioMaster <ExternalLink size={14} aria-hidden="true" /></a>
        </p>
      </div>
      <div className={styles.buy} data-lesson="Before you pay">
        <h3>Check these before you pay</h3>
        <ul className={styles.list}>
          <li><b>ELRS or 4-in-1?</b> They are different versions of the same radio, and it is hard to change later. ELRS for new models, 4-in-1 for models you already own.</li>
          <li><b>Mode 2.</b> The throttle is on the left and does not spring back. Ask for it if you learn with us.</li>
          <li><b>Batteries.</b> They are usually not in the box. Most of these radios take two 18650 cells. Buy good ones and check which way round they go.</li>
          <li><b>The right region.</b> The same radio is sold in versions for different countries. Ask the shop which one is allowed where you fly.</li>
        </ul>
      </div>
    </Chapter>
  )
}

/* ---- 4. the link and the modules ---- */

function Languages() {
  const [id, setId] = useState('elrs')
  const link = LINKS.find((l) => l.id === id)
  return (
    <div className={styles.languages} data-lesson="The radio's language">
      <div>
        <h3>Radio and receiver must speak the same language</h3>
        <p>The radio is in your hands and the receiver is in the model. If their languages differ, nothing happens, however good both are. This language is called the protocol.</p>
        <Options label="Protocol" options={LINKS} value={id} onChange={setId} />
      </div>
      <div className={styles.language} aria-live="polite">
        <h4>{link.name}</h4>
        <p>{link.says}</p>
        <dl className={styles.facts}>
          <div><dt>Talks to</dt><dd>{link.talks}</dd></div>
          <div><dt>Band</dt><dd>{link.band}</dd></div>
        </dl>
      </div>
    </div>
  )
}

function LinkChapter() {
  return (
    <Chapter id="link" kicker="Chapter 4 · The link" title="ELRS, 4-in-1 and long-range modules" lead="The radio in your hand is only half of the story. The link decides which models you can talk to, how quickly they answer and how far they can go.">
      <Languages />
      <RangeLab />
      <AntennaLab />
      <Scene
        name="Long-range modules"
        title="Add a module instead of a new radio"
        say="Many radios have an open bay on the back. A module slides in and gives the radio a second voice: more power, another band, or another language."
        picture={<Picture id="rg_module" alt="The back of a radio controller with an open bay, and a module with its own antenna about to slide into it" />}
        moreLabel="When do I need one?"
        more={(
          <ul className={styles.list}>
            <li><b>Not for learning.</b> The link inside a modern radio reaches farther than you can see your drone.</li>
            <li><b>For long flights behind trees and hills:</b> a 900 MHz or dual-band module, with the matching receiver.</li>
            <li><b>For old models:</b> a 4-in-1 module in an ELRS radio.</li>
          </ul>
        )}
      >
        <ul className={styles.list}>
          <li><b>Two sizes.</b> JR is the larger bay (TX15, Boxer, TX16S). Nano is the small one (Pocket, MT12). Buy the module that fits, or one with an adapter.</li>
          <li><b>One voice at a time.</b> Switch the inside link off when you use the module.</li>
          <li><b>Antenna first, power second.</b> Without an antenna the module can be damaged.</li>
          <li><b>Stay legal.</b> In India, 2.4 GHz may be used without a licence within power limits. The 915 MHz band sold in America is not on that list. Keep the drone in sight unless you have special permission.</li>
        </ul>
      </Scene>
    </Chapter>
  )
}

/* ---- 5. telemetry ---- */

const NUMBERS = [
  ['Link quality (LQ)', 'How many messages arrive, out of 100.', 'Turn back below 80%. This one matters most.'],
  ['Signal strength (RSSI)', 'How loud the radio is heard, in dBm. Always minus: -60 is loud, -100 is a whisper.', 'Set the alarm 5 to 10 above the limit of your packet rate. For 250 Hz that is about -100 dBm.'],
  ['Battery voltage', 'How full the flight battery is.', 'Come home at 3.6 volts a cell, land by 3.5.'],
  ['GPS', 'Where the drone is, how high and how fast.', 'After a crash, the last position is where you search.'],
  ['Vario', 'Whether the model is climbing or sinking, as a rising or falling tone.', 'Glider pilots use it to find rising air.'],
]

function Telemetry() {
  return (
    <Chapter id="telemetry" kicker="Chapter 5 · Telemetry" title="Telemetry: the model talks back" lead="Tele means far, metry means measuring. The model measures itself and sends you the numbers while it moves. It is the difference between guessing and knowing.">
      <TelemetryLab />
      <div className={styles.numbers} data-lesson="What each number means">
        <h3>Five numbers worth knowing</h3>
        <ul>{NUMBERS.map(([name, what, act]) => <li key={name}><h4>{name}</h4><p>{what}</p><p><b>Use it:</b> {act}</p></li>)}</ul>
      </div>
      <div className={styles.install} data-lesson="Switch it on">
        <h3>Switch telemetry on in four steps</h3>
        <ol>
          <li><b>Connect the radio to the model</b><p>Switch on both, with the propellers off, and wait until they are connected.</p></li>
          <li><b>Find the sensors</b><p>In EdgeTX open the model, then Telemetry, and choose Discover new. The names appear one by one.</p></li>
          <li><b>Set alarms, not only numbers</b><p>Let the radio say &quot;battery low&quot; aloud. You cannot read a screen while you fly.</p></li>
          <li><b>Test each alarm on the bench</b><p>Set the battery alarm high for a moment and listen. Then set it back.</p></li>
        </ol>
      </div>
      <div className={styles.buy} data-lesson="Who sends the numbers?">
        <h3>Who sends the numbers?</h3>
        <ul className={styles.list}>
          <li><b>On a drone:</b> the flight controller knows the battery and the GPS, and the receiver passes it on. Nothing to add.</li>
          <li><b>On a plane or car:</b> the receiver always sends signal strength. For battery voltage, choose a receiver that can measure it, or add a sensor.</li>
          <li><b>It shares the link.</b> A ratio of 1:64 means one message in 64 is an answer from the model. More answers leave less room for commands, so the standard setting is fine.</li>
        </ul>
      </div>
    </Chapter>
  )
}

/* ---- 6. holding and using it ---- */

const GRIPS = [
  { id: 'rg_thumb', label: 'Thumbs', says: 'The thumb ends rest on the sticks. Your palms press the sides and the other fingers carry the radio from below. Most beginners start here, and it is quick for flips.' },
  { id: 'rg_pinch', label: 'Pinch', says: 'Thumb and first finger hold each stick from two sides. Three fingers carry the radio. It gives finer control for smooth filming. A neck strap takes the weight.' },
  { id: 'rg_carhold', label: 'Pistol grip', says: 'For cars and boats. The left hand holds the grip with the first finger in the trigger. The right hand turns the wheel with thumb and fingertips, not with the whole arm.' },
]

function Grip() {
  const [id, setId] = useState('rg_thumb')
  const grip = GRIPS.find((g) => g.id === id)
  return (
    <Scene name="Hold it well" title="How do you hold it?" say={grip.says} picture={<Picture id={id} alt={`${grip.label}: ${grip.says}`} />}>
      <Options label="Grip" options={GRIPS} value={id} onChange={setId} />
      <ul className={styles.list}>
        <li>Shoulders down, elbows close to your body, wrists straight.</li>
        <li>Hold it like an egg: safe, but without squeezing.</li>
        <li>Your fingers must reach the arm switch without letting go of a stick.</li>
        <li>Stick ends screw up and down. Longer gives finer moves, shorter gives quicker ones.</li>
      </ul>
    </Scene>
  )
}

function Use() {
  return (
    <Chapter id="use" kicker="Chapter 6 · In your hands" title="Hold it, set it up, use it safely" lead="A good radio held badly flies badly. Learn the grip first, then connect it to your model once, and check it before every flight.">
      <Grip />
      <div className={styles.install} data-lesson="First time setup">
        <h3>From the box to the first flight</h3>
        <ol>
          <li><b>Charge and update</b><p>Put in the cells the right way round, charge by USB-C, and check the version of EdgeTX.</p></li>
          <li><b>Calibrate the sticks</b><p>Move both through their full range once, so the radio knows the ends and the middle.</p></li>
          <li><b>Make a new model</b><p>Give it a name. Each model keeps its own switches, alarms and receiver.</p></li>
          <li><b>Bind it to the receiver</b><p>Binding introduces the two to each other. With ELRS, use the same binding phrase in both, or press Bind.</p></li>
          <li><b>Choose your switches</b><p>Arm on one switch, flight mode on another, beeper on a third. Use the same places on every model.</p></li>
          <li><b>Test the failsafe</b><p>Propellers off. Switch the radio off. The motors must stop at once. If not, do not fly.</p></li>
        </ol>
      </div>
      <div className={styles.order} data-lesson="Before every flight">
        <h3>The order that keeps fingers safe</h3>
        <div>
          <article><h4>Starting</h4><ol><li>Antenna unfolded</li><li>Throttle down, arm switch off</li><li>Radio on, right model chosen</li><li>Then the model&apos;s battery</li><li>Step back, then arm</li></ol></article>
          <article><h4>Stopping</h4><ol><li>Disarm</li><li>Model&apos;s battery off</li><li>Then the radio off</li></ol></article>
        </div>
        <p>Easy to remember: the radio is the <b>first on and the last off</b>, so the model is never without a pilot.</p>
      </div>
      <Check
        questions={[
          { ask: 'A friend wants to drive an RC truck. Which kind of radio?', options: ['A small gamepad radio', 'A pistol grip with a wheel', 'The largest one with two sticks'], right: 1, hint: 'What feels natural for steering?', why: 'A wheel for steering and a trigger for the motor suit anything that drives.' },
          { ask: 'Your new ELRS radio does not move your old FlySky plane. Why?', options: ['They speak different languages', 'The radio has too little power', 'The plane is too old to fly'], right: 0, hint: 'Think of the protocol.', why: 'Radio and receiver need the same protocol. A 4-in-1 radio or module can talk to it, or you fit an ELRS receiver.' },
          { ask: 'You want more range. What do you try first?', options: ['Ten times more power', 'A clear view and a well-turned antenna', 'A faster packet rate'], right: 1, hint: 'One of these costs nothing.', why: 'Trees and a badly pointed antenna lose more signal than power can bring back.' },
          { ask: 'Link quality shows 100%, but RSSI is close to its limit. What now?', options: ['Keep going, 100% is perfect', 'Turn back now', 'Switch the radio off and on'], right: 1, hint: 'Look at how quickly link quality falls at the end.', why: 'Link quality stays high until the limit, then it drops suddenly. RSSI warns you earlier.' },
          { ask: 'You have landed. What do you switch off first?', options: ['The radio', 'The model', 'It does not matter'], right: 1, hint: 'First on, last off.', why: 'If the radio goes off first, the model has no pilot while its battery is still connected.' },
        ]}
        remember={['Choose what you want to control, then the radio.', 'ELRS for new models, 4-in-1 for the ones you already own.', 'Turn the side of the antenna to the model, never the tip.', 'Radio first on, last off.']}
      />
      <p className={styles.next}>Next: <Link to="/simulator-setup">connect your radio to a simulator</Link> and test every stick on the page.</p>
    </Chapter>
  )
}

const CHAPTERS = [
  { id: 'what', title: 'What a radio does', Body: What },
  { id: 'kinds', title: 'Which kind for what?', Body: Which },
  { id: 'radiomaster', title: 'The RadioMaster family', Body: Family },
  { id: 'link', title: 'ELRS and long-range modules', Body: LinkChapter },
  { id: 'telemetry', title: 'Telemetry', Body: Telemetry },
  { id: 'use', title: 'Hold it and use it', Body: Use },
]

export default function RadioControllers() {
  useDocumentMeta('RadioMaster Radio Controllers Explained: Which One to Buy, ELRS, Range and Telemetry | EGIRE Robotics', 'Which radio controller for FPV drones, RC planes, helicopters, cars and boats: RadioMaster TX15, Pocket, Boxer, TX16S and MT12 compared, ELRS and 4-in-1, long-range modules, telemetry and how to hold the sticks.')
  return (
    <PageWrapper quiet>
      <LessonPage course="Radio controllers" chapters={CHAPTERS} note="RadioMaster, ExpressLRS, EdgeTX and the other names belong to their owners. We have no link with them; the advice here is our own opinion." />
    </PageWrapper>
  )
}
