import { Target, Video, Bird, Flag, Mountain } from 'lucide-react'
import PageWrapper from '@components/layout/PageWrapper'
import LessonPage from '@components/lesson/LessonPage.jsx'
import { Photo } from '@components/lesson/Photo.jsx'
import { Chapter } from '../DroneHardware/parts.jsx'
import styles from './Intro.module.css'

const DRONE_TYPES = [
  {
    id: 'tinywhoop',
    photo: 'tinywhoop',
    alt: 'A very small drone with guards around its propellers',
    name: 'Tiny Whoops',
    icon: <Target size={24} />,
    desc: 'Small, lightweight (under 50g), and equipped with propeller guards (ducts). Perfect for flying indoors, safely around people, and learning the basics without risk of damage.',
    specs: ['Size: 65mm - 85mm', 'Battery: 1S - 2S LiPo', 'Use Case: Indoor, Safe'],
  },
  {
    id: 'cinewhoop',
    photo: 'cinewhoop',
    alt: 'A cinewhoop with guards around its propellers',
    name: 'Cinewhoops',
    icon: <Video size={24} />,
    desc: 'Larger than Tiny Whoops and designed specifically to carry action cameras like GoPros. Their ducted design makes them safe to fly near subjects for cinematic video production.',
    specs: ['Size: 2.5" - 3.5"', 'Battery: 4S - 6S LiPo', 'Use Case: Cinematic, Real Estate'],
  },
  {
    id: 'freestyle',
    photo: 'quad',
    alt: 'A 5-inch freestyle drone with open propellers',
    name: 'Freestyle (5-inch)',
    icon: <Bird size={24} />,
    desc: 'The gold standard of FPV. Open-propeller design for maximum thrust and agility. Built for acrobatic maneuvers, diving buildings, and raw power.',
    specs: ['Size: 5"', 'Battery: 4S - 6S LiPo', 'Use Case: Acrobatics, Bando flying'],
  },
  {
    id: 'racer',
    photo: 'race',
    alt: 'Two race pilots wearing goggles, and a row of racing drones ready to start',
    name: 'Racers',
    icon: <Flag size={24} />,
    desc: 'Stripped down to the bare minimum weight for pure speed. Highly aerodynamic frames designed for navigating tight tracks at 100+ mph.',
    specs: ['Size: 5"', 'Battery: 6S LiPo', 'Use Case: Professional Racing'],
  },
  {
    id: 'macro',
    photo: 'longRange',
    alt: 'A large drone with a GPS and long antennas flying over snowy mountains',
    name: 'Long Range / Macro',
    icon: <Mountain size={24} />,
    desc: 'Large drones built for efficiency and stability. Equipped with GPS and high-capacity batteries to fly miles away for mountain surfing.',
    specs: ['Size: 7" - 10"', 'Battery: 6S Li-Ion', 'Use Case: Mountain surfing, Exploration'],
  }
]

const BRANDS = [
  {
    id: 'dji',
    site: 'https://www.dji.com',
    name: 'DJI',
    tagline: 'The Industry Giant',
    desc: 'Dominates the digital video transmission space (DJI O3 Air Unit) and sells premium pre-built drones like the DJI Avata 2 and FPV.',
    color: '#E0E0E0',
    logo: '/images/brands/dji.png'
  },
  {
    id: 'iflight',
    site: 'https://shop.iflight.com',
    name: 'iFlight',
    tagline: 'Premium Bind-and-Fly',
    desc: 'Famous for the Nazgul series. Produces incredibly high-quality pre-built drones, frames, and motors loved by beginners and pros alike.',
    color: '#00d4ff',
    logo: '/images/brands/iflight.png'
  },
  {
    id: 'radiomaster',
    site: 'https://radiomasterrc.com',
    name: 'RadioMaster',
    tagline: 'The Control Standard',
    desc: 'The undisputed king of FPV controllers. Makers of the TX16S, Boxer, and Pocket radios running EdgeTX firmware.',
    color: '#ff4b4b',
    logo: '/images/brands/radiomaster.png'
  },
  {
    id: 'betafpv',
    site: 'https://betafpv.com',
    name: 'BetaFPV',
    tagline: 'Micro Drone Leaders',
    desc: 'Pioneers in the Tiny Whoop and micro drone categories. Excellent entry-level kits and ELRS hardware.',
    color: '#0055ff',
    logo: '/images/brands/betafpv.png'
  },
  {
    id: 'speedybee',
    site: 'https://www.speedybee.com',
    name: 'SpeedyBee',
    tagline: 'Bluetooth Tuning Pioneers',
    desc: 'Famous for mobile-app configuration. They make excellent flight controllers, ESCs, and controllers that can be tuned wirelessly via Bluetooth.',
    color: '#ffcc00',
    logo: '/images/brands/speedybee.jpg'
  },
  {
    id: 'geprc',
    site: 'https://geprc.com',
    name: 'GEPRC',
    tagline: 'High Performance Cinewhoops',
    desc: 'Leading manufacturer of cinematic and freestyle drones. Renowned for their high-quality CineLog series and robust engineering.',
    color: '#0070bb',
    logo: '/images/brands/geprc.png'
  },
  {
    id: 'tbs',
    site: 'https://www.team-blacksheep.com',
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

// all five classes together, so they can be compared at a glance
function Types() {
  return (
    <Chapter id="types" kicker="Chapter 1 · The classes" title="Types of drones" lead="From tiny indoor fliers to long-range mountain surfers: five classes of FPV drone, what each one is for and what powers it.">
      <div className={styles.types} data-lesson="The five classes">
        {DRONE_TYPES.map((type) => (
          <article key={type.id} className={styles.type}>
            <Photo id={type.photo} alt={type.alt} />
            <div className={styles.typeHead}>
              <span className={styles.typeIcon} aria-hidden="true">{type.icon}</span>
              <h3>{type.name}</h3>
            </div>
            <p className={styles.typeDesc}>{type.desc}</p>
            <dl className={styles.specs}>
              {type.specs.map(spec).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
          </article>
        ))}
      </div>
    </Chapter>
  )
}

function Brands() {
  return (
    <Chapter id="brands" kicker="Chapter 2 · The makers" title="Major brands" lead="The top manufacturers in the FPV space, and what each is best known for.">
      <div className={styles.brands} data-lesson="The seven brands">
        {BRANDS.map((brand) => (
          <article key={brand.id} className={styles.brand} style={{ '--brand-color': brand.color }}>
            <div className={styles.logo}><img src={brand.logo} alt={`${brand.name} logo`} /></div>
            <div>
              <h4>{brand.name}</h4>
              <p className={styles.tagline}>{brand.tagline}</p>
              <p>{brand.desc}</p>
              <a href={brand.site} target="_blank" rel="noreferrer">See their drones and parts<span className="sr-only"> on the {brand.name} website</span></a>
            </div>
          </article>
        ))}
      </div>
    </Chapter>
  )
}

const CHAPTERS = [
  { id: 'types', title: 'Types of drones', Body: Types },
  { id: 'brands', title: 'Major brands', Body: Brands },
]

export default function IntroToDrones() {
  return (
    <PageWrapper quiet>
      <LessonPage course="Intro to drones" chapters={CHAPTERS} />
    </PageWrapper>
  )
}
