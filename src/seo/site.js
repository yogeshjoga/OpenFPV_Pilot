// What search engines are told about the site and each public page. Plain data, so the build step (Node) and the site share it.
import { POSTS } from '../data/posts.js'
import { PROFILES } from '../config/social.js'

export const SITE = {
  url: 'https://www.egirerobotics.com',
  name: 'EGIRE Robotics',
  alternateNames: ['EGIRE', 'Egire Robotics India', 'EGIRE ROBOTICS FPV Drones'],
  tagline: 'FPV drone, AI and robotics training in India',
  email: 'contact@egirerobotics.com',
  phone: '+918500126104',
  whatsapp: '+919110566354',
  logo: '/images/logo-egire-robotics.png',
  ogImage: '/og-image.png',
  language: 'en-IN',
  // the official profiles, so search engines connect them to the site
  sameAs: Object.values(PROFILES).filter(Boolean),
}

const postRoutes = POSTS.map((p) => ({
  path: `/blog/${p.slug}`,
  title: `${p.title} | EGIRE Robotics`,
  description: p.description,
  h1: p.title,
  priority: 0.8,
  type: 'article',
  post: p,
}))

// Every public page. `body` is the text a crawler reads before the page's own scripts run.
export const ROUTES = [
  {
    path: '/',
    title: 'EGIRE Robotics | FPV Drone Training, Drone Building and Robotics in India',
    description: 'EGIRE Robotics is an Indian FPV drone, AI and robotics training company: FPV piloting workshops, drone building, simulators and a 90-day course for students and colleges across India.',
    h1: 'EGIRE Robotics: FPV drone, AI and robotics training in India',
    priority: 1.0,
    body: [
      'EGIRE Robotics teaches FPV drone piloting, drone building, AI and robotics to learners from age 5 to 45, with workshops at engineering colleges and universities across India.',
      'Our programs start in a simulator and move to real FPV flying, then cover building and tuning drones, racing practice, cinematography, agriculture drones, 3D mapping, LiDAR and GIS, and AI and computer vision.',
      'We also supply drone spares and teach drone, AI and robotics skills with ROS 2, Python and embedded systems.',
    ],
    links: ['/workshops', '/blog', '/enquire', '/about'],
  },
  {
    path: '/workshops',
    title: 'Drone, AI and Robotics Programs, Workshops and Internships in India | EGIRE Robotics',
    description: 'EGIRE Robotics programs: FPV drone engineering programme, online drone internship, college workshops and a 90-day course. DGCA and robotics programs coming soon. Fees from Rs 7,999.',
    h1: 'Drone, AI and robotics programs, workshops and internships in India',
    priority: 0.95,
    body: [
      'Two programs are open now, the 50-day FPV Drone Engineering Programme and a 45-day online Drone Technology internship, both with a downloadable brochure. EGIRE Robotics also runs hands-on workshops for engineering colleges, universities and schools. College workshops come in three grades, each with a certificate: Grade 3 Simulation Skill (7 days, 15 hours), Grade 2 Moderate Skill (10 days, 40 hours) and Grade 1 Professional (15 days, 70 hours).',
      'Workshops cover FPV piloting, building a drone from scratch, drone racing practice, cinematography, agriculture drones, 3D mapping and AI.',
      'Fees start from Rs 7,999 per person. Send an enquiry to arrange a workshop at your college.',
    ],
    links: ['/enquire', '/blog/fpv-drones-india', '/gallery'],
  },
  {
    path: '/app',
    title: 'EGIRE Robotics Android App | Programs, Lessons and the Electronics Atlas',
    description: 'Download the EGIRE Robotics Android app (about 10 MB): the programs, the lessons, the offline Electronics Atlas and, for accepted students, the CRM.',
    h1: 'The EGIRE Robotics Android app',
    priority: 0.6,
    body: ['The EGIRE Robotics Android app brings the programs, the Academy lessons and the Electronics Atlas to your phone in one small download. The Atlas and the saved pages work with no internet.'],
    links: ['/workshops', '/enquire'],
  },
  {
    path: '/about',
    title: 'About EGIRE Robotics | Drone and Robotics Training Team in India',
    description: 'Meet the team behind EGIRE Robotics: FPV pilots, drone builders and robotics engineers training students and professionals across India.',
    h1: 'About EGIRE Robotics',
    priority: 0.8,
    body: ['EGIRE Robotics is a drone, AI and robotics training company in India. Our trainers fly, build and tune FPV drones and teach students from age 5 to 45.'],
    links: ['/workshops', '/enquire'],
  },
  {
    path: '/research',
    title: 'Drone and Robotics Research | EGIRE Robotics',
    description: 'Research and engineering notes from EGIRE Robotics on FPV drones, flight control, computer vision and robotics.',
    h1: 'Research from EGIRE Robotics',
    priority: 0.7,
    body: ['Notes and projects from the EGIRE Robotics team on FPV drones, flight control, computer vision and robotics.'],
    links: ['/blog', '/workshops'],
  },
  {
    path: '/gallery',
    title: 'Drone Workshop Photos and FPV Flying Gallery | EGIRE Robotics',
    description: 'Photos from EGIRE Robotics drone workshops, FPV flying sessions and college events across India.',
    h1: 'Gallery: drone workshops and FPV flying',
    priority: 0.7,
    body: ['Photos from our FPV drone workshops, flying sessions and events at colleges.'],
    links: ['/workshops'],
  },
  {
    path: '/blog',
    title: 'FPV Drone, DJI and Robotics Blog India | EGIRE Robotics',
    description: 'Guides and articles on FPV drones, DJI vs FPV, drone rules in India, building a drone, simulators, drone pilot training and robotics from EGIRE Robotics.',
    keywords: ['FPV drone blog India', 'drone guides India', 'drone rules India', 'build FPV drone', 'DJI vs FPV', 'drone pilot training', 'EGIRE Robotics'],
    h1: 'FPV drone guides and articles for India',
    priority: 0.9,
    body: ['Guides and articles on FPV drones, the difference between DJI-style camera drones and FPV drones, the drone rules in India, building an FPV drone, simulators and drone pilot training, from the EGIRE Robotics team.'],
    links: POSTS.map((p) => `/blog/${p.slug}`),
    type: 'collection',
  },
  {
    path: '/enquire',
    title: 'Enquire: Book a Drone Workshop or Demo | EGIRE Robotics',
    description: 'Register for an FPV drone workshop, book a demo session or ask about bringing EGIRE Robotics to your college in India.',
    h1: 'Enquire about a drone workshop',
    priority: 0.8,
    body: ['Send an enquiry to register for a workshop, book a demo session or arrange a workshop at your college. You can also call, WhatsApp or email us.'],
    links: ['/workshops'],
  },
  ...postRoutes,
  { path: '/academy', title: 'Drone Academy: Learn to Build and Fly a Drone in Ten Steps | EGIRE Robotics', description: 'A step-by-step path from your first look at a drone to building, wiring, flying and tuning one. 3D lessons, labs and simulators. Free with sign-in.', h1: 'Learn to build and fly a drone, one step at a time', priority: 0.9, body: ['Ten steps in order. Understand it: intro to drones, how a drone works, drone physics. Build it: drone hardware, the parts catalog, the configurator, wiring lessons and the wiring builder. Fly it: FPV piloting and PID tuning.'], links: ['/intro', '/drone-lab/how-it-works', '/physics', '/drone-hardware', '/catalog', '/drone-lab/configurator', '/wiring-lab/lessons', '/fpv-piloting', '/pid-tuning', '/workshops'] },
  // Academy pages: a signed-in member sees the full lesson; a search engine reads this summary.
  { path: '/intro', title: 'Intro to Drones: How a Drone Flies | EGIRE Robotics Academy', description: 'Start from zero: what a drone is, how it flies and what every part does. Free with sign-in.', h1: 'Intro to Drones', priority: 0.6, body: ['Start from zero: how a quadcopter flies and what every part does.'], links: ['/blog/fpv-drones-india'] },
  { path: '/physics', title: 'Drone Physics and Aerodynamics: 3D Lessons, Formulas and Maths | EGIRE Robotics', description: 'Learn how a drone flies with 3D animations: thrust, lift, drag, torque, frame balance, altitude, ground effect, battery time, a CPL-style ground class and the maths you need. Free with sign-in.', h1: 'How a drone really flies: the physics, the air and the maths', priority: 0.7, body: ['Six chapters with live 3D labs: forces and thrust, lift and drag, rotation and frame design, air, ground effect and battery, the ground class a commercial pilot studies (CPL), and the school maths you need with worked examples.'], links: [] },
  { path: '/fpv-piloting', title: 'FPV Piloting Course Online: Angle, Acro and 3D Modes | EGIRE Robotics', description: 'Learn FPV piloting with 3D lessons: flight modes, stick moves, loops, flips and race turns. Free with sign-in.', h1: 'FPV Piloting', priority: 0.8, body: ['Learn Angle, Acro and 3D modes, stick combinations, loops, flips and race moves on a 3D drone.'], links: ['/blog/fpv-drones-india'] },
  { path: '/pid-tuning', title: 'PID Tuning for FPV Drones: Learn Betaflight Tuning | EGIRE Robotics', description: 'Understand P, I and D and tune a drone in a safe simulation, with a Betaflight guide. Free with sign-in.', h1: 'PID Tuning', priority: 0.7, body: ['What each PID gain does, a tuning lab with live charts and a Betaflight guide.'], links: [] },
  { path: '/drone-hardware', title: 'Drone Hardware Explained: Frames, Motors, ESC and Radio | EGIRE Robotics', description: 'Why drone frames are carbon, why drones shake, why 6S cooks 4S motors and how a radio works, with 3D animations. Free with sign-in.', h1: 'Drone Hardware', priority: 0.7, body: ['Frames, vibration, power and radio explained with 3D animations.'], links: ['/blog/build-fpv-drone-india'] },
  { path: '/drone-lab/how-it-works', title: 'How a Drone Works: Interactive 3D Drone Lab | EGIRE Robotics', description: 'See how a drone works inside, in 2D and 3D. Free with sign-in.', h1: 'How a drone works', priority: 0.6, body: ['An interactive look inside a drone.'], links: [] },
  { path: '/drone-lab/configurator', title: 'FPV Drone Configurator: Build and Compare Drone Setups | EGIRE Robotics', description: 'Configure a drone and see live performance charts. Free with sign-in.', h1: 'Drone configurator', priority: 0.6, body: ['Choose parts and see thrust, weight and flight time.'], links: ['/blog/build-fpv-drone-india'] },
  { path: '/wiring-lab/lessons', title: 'FPV Drone Wiring Lessons and Practice Builder | EGIRE Robotics', description: 'Learn how every wire connects on an FPV drone and practise on a builder that checks your work. Free with sign-in.', h1: 'Wiring Lab', priority: 0.6, body: ['Wiring lessons for each board and a practice builder.'], links: ['/blog/build-fpv-drone-india'] },
  { path: '/catalog', title: 'FPV Drone Parts Catalog: Motors, Frames, Cameras | EGIRE Robotics', description: 'Compare FPV drone motors, frames, cameras and more with real specifications. Free with sign-in.', h1: 'Parts catalog', priority: 0.6, body: ['Real specifications for FPV drone parts.'], links: [] },
  { path: '/training', title: 'Drone Courses and Programs in India | EGIRE Robotics', description: 'EGIRE Robotics courses and programs: FPV piloting, drone building, AI and robotics.', h1: 'Programs', priority: 0.7, body: ['Courses for students and colleges: what each covers and who it is for.'], links: ['/workshops'] },
]

export const faqs = (route) => route.post?.faq ?? []
