import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Building2, FlaskConical, GraduationCap, Landmark, Mail } from 'lucide-react'
import PageWrapper from '@components/layout/PageWrapper'
import { CONTACT_EMAIL } from '@config/constants'
import { ART } from '@config/academy'
import { Options } from '@components/lesson/Scene.jsx'
import useDocumentMeta from '@lib/useDocumentMeta'
import { small } from '@lib/img'
import styles from './Research.module.css'

// The five-year plan, in the order we intend to build it, grouped into four phases.
const PHASES = [
  {
    label: 'Phase 1',
    title: 'Own the hardware',
    blurb: 'Design the controllers and electronics that sit between a pilot and a drone.',
    stages: [
      {
        n: 1,
        art: 'sim_desk',
        alt: "A laptop with a drone simulator and a hand controller joined by a cable",
        title: 'Simulator controller',
        plain: 'A hand controller for practising on a computer first, so a pilot can learn without risking a real drone.',
        result: 'A USB controller for flight simulators',
      },
      {
        n: 2,
        art: 'radio_link',
        alt: "A radio controller sending commands to a drone in the air",
        title: 'ELRS controller',
        plain: 'The hand controller used to fly a real drone. It uses ExpressLRS, an open and widely used long-range radio link.',
        result: 'A radio transmitter for real flights',
      },
      {
        n: 3,
        art: 'esc_board',
        alt: "A speed controller board",
        title: 'ESC (speed controller)',
        plain: 'The small board that tells each motor how fast to spin. It decides how the drone climbs, turns and stops.',
        result: 'Speed controller boards for FPV motors',
      },
      {
        n: 4,
        art: 'fc_board',
        alt: "A flight controller board",
        title: 'FC (flight controller)',
        plain: 'The drone’s brain. It reads its sensors many times a second and keeps the drone steady and level.',
        result: 'A flight controller board with its own software',
      },
    ],
  },
  {
    label: 'Phase 2',
    title: 'Add intelligence',
    blurb: 'Bring artificial intelligence onto the drone, then teach it to fly.',
    stages: [
      {
        n: 5,
        art: 'ai_board',
        alt: "A flight controller with a small AI chip on it, and its camera",
        title: 'FC with an AI chip',
        plain: 'The same brain with a small AI computer beside it. The drone can understand what its camera sees without sending video to a ground computer.',
        result: 'A flight controller with on-board AI',
      },
      {
        n: 6,
        art: 'ai_learning',
        alt: "A drone learning to fly through a gate: two tries fail, one succeeds",
        title: 'AI FPV pilot (reinforcement learning)',
        plain: 'Software that learns to fly by practising millions of times in a simulator, rewarded for good flying. It is aimed at the needs of Indian defence.',
        result: 'An autonomous AI pilot for FPV drones',
      },
    ],
  },
  {
    label: 'Phase 3',
    title: 'Build the ecosystem',
    blurb: 'Connect the parts, the people and the training into one Indian FPV industry.',
    stages: [
      {
        n: 7,
        art: 'ecosystem',
        alt: "Parts, builders, pilots and trainers joined in a circle around one drone",
        title: 'An India-based FPV drone ecosystem',
        plain: 'Parts, makers, trainers and pilots working together in India, so an FPV drone can be designed, built and flown without depending on imports.',
        result: 'A connected supply and skills chain in India',
      },
    ],
  },
  {
    label: 'Phase 4',
    title: 'Go heavy',
    blurb: 'Take what we learn to larger aircraft for enterprise work.',
    stages: [
      {
        n: 8,
        art: 'heavy_lift',
        alt: "A large drone with many propellers lifting a crate",
        title: 'Heavy-payload drones for enterprise',
        plain: 'Research into larger drones that can lift and carry heavy loads for businesses. “Payload” means whatever the drone carries.',
        result: 'Research on heavy-lift enterprise drones',
      },
    ],
  },
]

const STAGE_COUNT = PHASES.reduce((sum, p) => sum + p.stages.length, 0)

// The words used on this page, in plain language.
const GLOSSARY = [
  { term: 'FPV', text: 'First-person view. The pilot flies by watching live video from the drone’s own camera.' },
  { term: 'Flight controller', text: 'The drone’s brain. It keeps the drone steady in the air.' },
  { term: 'ESC', text: 'Electronic speed controller. It sets how fast each motor spins.' },
  { term: 'ELRS', text: 'ExpressLRS. An open, long-range radio link between the pilot’s controller and the drone.' },
  { term: 'AI chip', text: 'A small computer on the drone that can recognise what the camera sees and decide what to do.' },
  { term: 'Reinforcement learning', text: 'Teaching software by practice. It tries, is scored, and improves, much like a pilot in a simulator.' },
]

// Why we do not simply buy what already exists.
const REASONS = [
  {
    title: 'We cannot see inside what we buy',
    art: 'sealed_box',
    alt: 'A closed black box with a question mark, next to an open circuit board',
    example: 'A ready-made radio or flight controller is a sealed box. You trust what its maker says is inside. For sensitive work, you want to read and check every part yourself.',
    answer: 'Our own controllers and flight software that we can inspect fully (stages 2 to 4).',
  },
  {
    title: 'The parts come from far away',
    art: 'far_parts',
    alt: 'Drone parts travelling a long way across the sea',
    example: 'Most flight controllers, speed controllers and radios used for FPV drones are made abroad. If supply is delayed or stopped, every drone that depends on them is delayed too.',
    answer: 'Parts designed and made in India, and a local supply chain (stages 3 and 7).',
  },
  {
    title: 'Hobby parts are not built for hard work',
    art: 'hard_work',
    alt: 'A drone over a hot desert and a drone in snow',
    example: 'Most FPV gear is designed for racing and filming. Heat, dust, cold, shaking and long storage are different problems, and they need parts designed with them in mind.',
    answer: 'Designs made for tougher conditions, tested before they are used (stages 3 to 5).',
  },
  {
    title: 'Today’s drone needs a live radio link',
    example: 'If the link between pilot and drone is cut or jammed, a typical FPV drone has no one to guide it and lands or falls. See the two pictures: what happens today, and with an AI pilot.',
    answer: 'A drone that can keep going by itself with an AI pilot on board (stages 5 and 6).',
  },
  {
    title: 'India needs the skills as well as the parts',
    art: 'classroom',
    alt: 'An instructor teaching a class of students',
    example: 'Making a drone is more than assembling it. India needs engineers, trainers and pilots who understand every layer, not only people who can fly one.',
    answer: 'Training and research that grow together, as we already do in our workshops (stage 7).',
  },
]

// where each part sits on the opening picture, in percent from the top; a line runs from the label to the part
const HERO_LABELS = [
  { y: 39, side: 'right', text: 'AI chip', stage: 'Stage 5' },
  { y: 48, side: 'left', text: 'Flight controller', stage: 'Stage 4' },
  { y: 56, side: 'right', text: 'Speed controller', stage: 'Stage 3' },
]

// The chain from the pilot to the motors, each part with its picture.
const CHAIN = [
  { id: 'radio', art: 'radio_top', name: 'Pilot’s controller', text: 'Held in the pilot’s hands. Sends the commands.', stage: 'Stages 1 and 2', next: 'Radio link' },
  { id: 'fc', art: 'fc_board', name: 'Flight controller', text: 'The drone’s brain. Keeps it steady.', stage: 'Stage 4', next: 'How fast?' },
  { id: 'esc', art: 'esc_board', name: 'Speed controller (ESC)', text: 'Sets how fast each motor spins.', stage: 'Stage 3', next: 'Power' },
  { id: 'motor', art: 'motor_push', name: 'Motors and propellers', text: 'Spin to lift and move the drone.', stage: 'Existing parts' },
]

const LINK = [
  { id: 'link_lost_today', label: 'Today', alt: 'A drone sinking to the ground after its radio link is cut', text: 'The link is cut. Nobody is guiding the drone, so it stops short of its goal and lands or falls.' },
  { id: 'link_lost_ai', label: 'With an AI pilot on board', alt: 'A drone flying on to its goal after its radio link is cut', text: 'The link is cut, but the drone’s own AI keeps flying and carries on towards its goal.' },
]

function LinkLost() {
  const [id, setId] = useState(LINK[0].id)
  const now = LINK.find((l) => l.id === id)
  return (
    <figure className={styles.lost}>
      <img key={id} {...small(ART(id), 640)} alt={now.alt} loading="lazy" />
      <figcaption>
        <h4>What happens when the radio link is lost</h4>
        <Options label="When the link is lost" options={LINK} value={id} onChange={setId} />
        <p aria-live="polite">{now.text}</p>
      </figcaption>
    </figure>
  )
}

export default function Research() {
  useDocumentMeta(
    'Research | EGIRE Robotics',
    'The EGIRE Robotics five-year research roadmap: from our own simulator and ELRS controllers, ESC and flight controllers, to an AI FPV pilot and an India-based FPV drone ecosystem.',
  )

  return (
    <PageWrapper>
      <div className={styles.page}>
        <header className={styles.hero}>
          <div className={`container ${styles.heroInner}`}>
            <div>
              <h1>Research roadmap: the next five years</h1>
              <p className={styles.lead}>
                In five years we plan to design India’s own FPV drone parts, put artificial intelligence on the drone, and help build the industry around them.
                This page explains what we will build, in what order, and why.
              </p>
              <p className={styles.facts}>{STAGE_COUNT} stages in {PHASES.length} phases, over 5 years. All of it is planned work.</p>
              <div className={styles.go}>
                <a href="#roadmap" className={styles.primary}>See the eight stages</a>
                <a href="#collaborate" className={styles.secondary}>Work with us</a>
              </div>
            </div>
            <figure className={styles.heroArt}>
              <img src={ART('research_hero')} alt="A drone opened up in layers: battery, top plate, AI chip, flight controller, speed controller, frame and motors" fetchPriority="high" />
              {HERO_LABELS.map((l) => <span key={l.text} data-side={l.side} style={{ top: `${l.y}%` }}>{l.text}<b>{l.stage}</b></span>)}
            </figure>
          </div>
        </header>

        <section className={`container ${styles.block}`} aria-labelledby="how-title">
          <header className={styles.head}>
            <h2 id="how-title">How a drone is flown, and where we fit in</h2>
            <p>Every drone is a chain of parts. The pilot’s commands travel along it to the motors. We plan to design the parts marked with a stage number.</p>
          </header>
          <ol className={styles.chain}>
            {CHAIN.map((c) => (
              <li key={c.id}>
                <div className={styles.pic}><img {...small(ART(c.art), 294)} alt="" loading="lazy" /></div>
                {c.next && <span className={styles.wire}><i aria-hidden="true" />{c.next}</span>}
                <h3>{c.name}</h3>
                <p>{c.text}</p>
                <b data-ours={c.id !== 'motor' || undefined}>{c.stage}</b>
              </li>
            ))}
          </ol>
          <div className={styles.ai}>
            <img {...small(ART('ai_board'), 551)} alt="A flight controller with an AI chip and a camera beside it" loading="lazy" />
            <div>
              <h3>AI chip</h3>
              <p>An optional second brain that can fly the drone by itself. It sits beside the flight controller.</p>
              <b data-ours>Stages 5 and 6</b>
            </div>
          </div>
          <p className={styles.note}>Stage 7 connects all of this into one Indian industry, and stage 8 applies it to larger drones.</p>
        </section>

        <section className={`container ${styles.block}`} aria-labelledby="why-title">
          <header className={styles.head}>
            <h2 id="why-title">Why research new parts when drones already exist?</h2>
            <p>
              Good FPV technology already exists, and we use it where it is good. For example, we build on the open ExpressLRS radio link rather than inventing a new one.
              We research where today’s parts leave a gap for India. These are the five gaps, each with an example.
            </p>
          </header>
          <ol className={styles.reasons}>
            {REASONS.map((r, i) => (
              <li key={r.title}>
                {r.art ? <figure className={styles.reasonArt}><img {...small(ART(r.art), 454)} alt={r.alt} loading="lazy" /></figure> : <LinkLost />}
                <div className={styles.reasonText}>
                  <h3>{i + 1}. {r.title}</h3>
                  <p>{r.example}</p>
                  <p className={styles.plan}><b>Our plan</b>{r.answer}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="roadmap" className={`container ${styles.block}`} aria-labelledby="roadmap-title">
          <header className={styles.head}>
            <h2 id="roadmap-title">The eight stages, in order</h2>
            <p>Each stage builds on the one before it. We start with the controllers a pilot holds and finish with larger drones for enterprise work.</p>
          </header>
          {PHASES.map((phase) => (
            <section key={phase.label} className={styles.phase} aria-label={`${phase.label}: ${phase.title}`}>
              <header>
                <p>{phase.label}</p>
                <h3>{phase.title}</h3>
                <p>{phase.blurb}</p>
              </header>
              <ol>
                {phase.stages.map((s) => (
                  <li key={s.n} className={styles.stage}>
                    <img {...small(ART(s.art), 294)} alt={s.alt} loading="lazy" />
                    <div>
                      <h4><span>{s.n}</span>{s.title}</h4>
                      <p>{s.plain}</p>
                      <p className={styles.result}><b>Result</b>{s.result}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
          <p className={styles.note}>This is a plan, not a list of finished products. Each stage builds on the one before it, and timings will move as the research does.</p>
        </section>

        <section className={`container ${styles.block}`} aria-labelledby="words-title">
          <header className={styles.head}><h2 id="words-title">The words used on this page</h2></header>
          <dl className={styles.words}>
            {GLOSSARY.map((g) => <div key={g.term}><dt>{g.term}</dt><dd>{g.text}</dd></div>)}
          </dl>
        </section>

        <section id="collaborate" className={`container ${styles.cta}`} aria-labelledby="research-cta-title">
          <div>
            <h2 id="research-cta-title">Work with us on this</h2>
            <p>Tell us which stage you would like to work on and what you can bring. We reply to every enquiry.</p>
            <ul>
              <li><GraduationCap size={18} aria-hidden="true" /> Students</li>
              <li><Building2 size={18} aria-hidden="true" /> Colleges</li>
              <li><FlaskConical size={18} aria-hidden="true" /> Researchers</li>
              <li><Landmark size={18} aria-hidden="true" /> Industry and government</li>
            </ul>
          </div>
          <div className={styles.ctaGo}>
            <Link to="/enquire?type=general&from=research">Send an enquiry <ArrowRight size={18} aria-hidden="true" /></Link>
            <a href={`mailto:${CONTACT_EMAIL}`}><Mail size={16} aria-hidden="true" /> {CONTACT_EMAIL}</a>
          </div>
        </section>
      </div>
    </PageWrapper>
  )
}
