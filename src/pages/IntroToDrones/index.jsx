import { Target, Video, Bird, Flag, Mountain } from 'lucide-react'
import PageWrapper from '@components/layout/PageWrapper'
import LessonDeck from '@components/lesson/LessonDeck.jsx'
import { Chapter } from '../DroneHardware/parts.jsx'
import styles from './Intro.module.css'

const DRONE_TYPES = [
  {
    id: 'tinywhoop',
    name: 'Tiny Whoops',
    icon: <Target size={44} />,
    desc: 'Small, lightweight (under 50g), and equipped with propeller guards (ducts). Perfect for flying indoors, safely around people, and learning the basics without risk of damage.',
    specs: ['Size: 65mm - 85mm', 'Battery: 1S - 2S LiPo', 'Use Case: Indoor, Safe'],
  },
  {
    id: 'cinewhoop',
    name: 'Cinewhoops',
    icon: <Video size={44} />,
    desc: 'Larger than Tiny Whoops and designed specifically to carry action cameras like GoPros. Their ducted design makes them safe to fly near subjects for cinematic video production.',
    specs: ['Size: 2.5" - 3.5"', 'Battery: 4S - 6S LiPo', 'Use Case: Cinematic, Real Estate'],
  },
  {
    id: 'freestyle',
    name: 'Freestyle (5-inch)',
    icon: <Bird size={44} />,
    desc: 'The gold standard of FPV. Open-propeller design for maximum thrust and agility. Built for acrobatic maneuvers, diving buildings, and raw power.',
    specs: ['Size: 5"', 'Battery: 4S - 6S LiPo', 'Use Case: Acrobatics, Bando flying'],
  },
  {
    id: 'racer',
    name: 'Racers',
    icon: <Flag size={44} />,
    desc: 'Stripped down to the bare minimum weight for pure speed. Highly aerodynamic frames designed for navigating tight tracks at 100+ mph.',
    specs: ['Size: 5"', 'Battery: 6S LiPo', 'Use Case: Professional Racing'],
  },
  {
    id: 'macro',
    name: 'Long Range / Macro',
    icon: <Mountain size={44} />,
    desc: 'Large drones built for efficiency and stability. Equipped with GPS and high-capacity batteries to fly miles away for mountain surfing.',
    specs: ['Size: 7" - 10"', 'Battery: 6S Li-Ion', 'Use Case: Mountain surfing, Exploration'],
  }
]

const BRANDS = [
  {
    id: 'dji',
    name: 'DJI',
    tagline: 'The Industry Giant',
    desc: 'Dominates the digital video transmission space (DJI O3 Air Unit) and sells premium pre-built drones like the DJI Avata 2 and FPV.',
    color: '#E0E0E0',
    logo: '/images/brands/dji.png'
  },
  {
    id: 'iflight',
    name: 'iFlight',
    tagline: 'Premium Bind-and-Fly',
    desc: 'Famous for the Nazgul series. Produces incredibly high-quality pre-built drones, frames, and motors loved by beginners and pros alike.',
    color: '#00d4ff',
    logo: '/images/brands/iflight.png'
  },
  {
    id: 'radiomaster',
    name: 'RadioMaster',
    tagline: 'The Control Standard',
    desc: 'The undisputed king of FPV controllers. Makers of the TX16S, Boxer, and Pocket radios running EdgeTX firmware.',
    color: '#ff4b4b',
    logo: '/images/brands/radiomaster.png'
  },
  {
    id: 'betafpv',
    name: 'BetaFPV',
    tagline: 'Micro Drone Leaders',
    desc: 'Pioneers in the Tiny Whoop and micro drone categories. Excellent entry-level kits and ELRS hardware.',
    color: '#0055ff',
    logo: '/images/brands/betafpv.png'
  },
  {
    id: 'speedybee',
    name: 'SpeedyBee',
    tagline: 'Bluetooth Tuning Pioneers',
    desc: 'Famous for mobile-app configuration. They make excellent flight controllers, ESCs, and controllers that can be tuned wirelessly via Bluetooth.',
    color: '#ffcc00',
    logo: '/images/brands/speedybee.jpg'
  },
  {
    id: 'geprc',
    name: 'GEPRC',
    tagline: 'High Performance Cinewhoops',
    desc: 'Leading manufacturer of cinematic and freestyle drones. Renowned for their high-quality CineLog series and robust engineering.',
    color: '#0070bb',
    logo: '/images/brands/geprc.png'
  },
  {
    id: 'tbs',
    name: 'Team BlackSheep',
    tagline: 'Long Range Pioneers',
    desc: 'Legendary brand that pioneered the Crossfire long-range control link and the iconic TBS Tango 2 controller.',
    color: '#ffa500',
    logo: '/images/brands/tbs.png'
  }
]

// "Size: 5 inch" as its two halves
const spec = (line) => {
  const at = line.indexOf(':')
  return [line.slice(0, at), line.slice(at + 1).trim()]
}

// one class of drone to a slide, then all of them side by side
function Types() {
  return (
    <Chapter id="types" kicker="Chapter 1 · The classes" title="Types of drones" lead="From tiny indoor fliers to long-range mountain surfers: five classes of FPV drone, what each one is for and what powers it.">
      {DRONE_TYPES.map((type, i) => (
        <article key={type.id} className={styles.type} data-lesson={type.name}>
          <div className={styles.typeIcon} aria-hidden="true">{type.icon}</div>
          <p className={styles.count}>Class {i + 1} of {DRONE_TYPES.length}</p>
          <h3>{type.name}</h3>
          <p className={styles.typeDesc}>{type.desc}</p>
          <dl className={styles.specs}>
            {type.specs.map(spec).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </article>
      ))}
      <div className={styles.compare} data-lesson="All five side by side">
        <h3>All five side by side</h3>
        <table>
          <thead><tr><th scope="col">Class</th>{DRONE_TYPES[0].specs.map(spec).map(([label]) => <th key={label} scope="col">{label}</th>)}</tr></thead>
          <tbody>
            {DRONE_TYPES.map((type) => <tr key={type.id}><th scope="row">{type.name}</th>{type.specs.map(spec).map(([label, value]) => <td key={label}>{value}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
    </Chapter>
  )
}

const BRAND_SLIDES = [
  { name: 'Video, drones and radios', brands: BRANDS.slice(0, 4) },
  { name: 'Tuning, cinewhoops and long range', brands: BRANDS.slice(4) },
]

function Brands() {
  return (
    <Chapter id="brands" kicker="Chapter 2 · The makers" title="Major brands" lead="The top manufacturers in the FPV space, and what each is best known for.">
      {BRAND_SLIDES.map((slide) => (
        <div key={slide.name} data-lesson={slide.name}>
          <h3 className={styles.slideTitle}>{slide.name}</h3>
          <div className={styles.brands}>
            {slide.brands.map((brand) => (
              <article key={brand.id} className={styles.brand} style={{ '--brand-color': brand.color }}>
                <div className={styles.logo}><img src={brand.logo} alt={`${brand.name} logo`} /></div>
                <div>
                  <h4>{brand.name}</h4>
                  <p className={styles.tagline}>{brand.tagline}</p>
                  <p>{brand.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      ))}
    </Chapter>
  )
}

const CHAPTERS = [
  { id: 'types', title: 'Types of drones', Body: Types },
  { id: 'brands', title: 'Major brands', Body: Brands },
]

export default function IntroToDrones() {
  return (
    <PageWrapper presentation>
      <LessonDeck course="Intro to drones" chapters={CHAPTERS} />
    </PageWrapper>
  )
}
