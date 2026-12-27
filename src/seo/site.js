// What search engines are told about the site and each public page. Plain data, so the build step (Node) and the site share it.
import { POSTS, relatedPosts } from '../data/posts.js'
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
  links: ['/blog', ...relatedPosts(p).map((r) => `/blog/${r.slug}`), '/workshops'],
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
      'Two programs are open now, the 50-day FPV Drone Engineering Programme and a 45-day online Drone Technology internship, both with a downloadable brochure. The three college workshop grades have a brochure each too. EGIRE Robotics also runs hands-on workshops for engineering colleges, universities and schools. College workshops come in three grades, each with a certificate: Grade 3 Simulation Skill (7 days, 15 hours), Grade 2 Moderate Skill (10 days, 40 hours) and Grade 1 Professional (15 days, 70 hours).',
      'Workshops cover FPV piloting, building a drone from scratch, drone racing practice, cinematography, agriculture drones, 3D mapping and AI.',
      'Drone skills are useful to electrical, computer science, mechanical, agriculture, civil and defence students, and to anyone who wants to be a pilot. The page explains the work each field leads to, collects news reports about drones in Andhra Pradesh and other states, and shows the way from the first lesson to a job application. We give job support and job readiness training, not a job guarantee.',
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
    title: 'Learn FPV Drones, Agri Robotics and AI: Guides with Pictures | EGIRE Robotics',
    description: 'Learn to fly, design, build and debug FPV drones, with pictures. Guides on drone rules in India, DJI drones, agriculture drones, robotics and careers.',
    keywords: ['FPV drone blog India', 'drone guides India', 'drone rules India', 'build FPV drone', 'DJI vs FPV', 'drone pilot training', 'EGIRE Robotics'],
    h1: 'Learn drones and robotics, one clear guide at a time',
    priority: 0.9,
    body: ['How to learn FPV piloting, design, solder, build, tune and debug a drone, how agriculture drones and farm robots work in India, how to learn robotics with ROS 2, and which drone and robotics careers are growing.', 'Guides and articles on FPV drones, the difference between DJI-style camera drones and FPV drones, the drone rules in India, building an FPV drone, simulators and drone pilot training, from the EGIRE Robotics team.'],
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
  { path: '/academy', title: 'Drone Academy: Learn to Build and Fly a Drone Step by Step | EGIRE Robotics', description: 'Understand it, simulate it, build it, fly it: a step-by-step path from your first look at a robot to flying and tuning your own drone. Free with sign-in.', h1: 'Learn to build and fly a drone, one step at a time', priority: 0.9, body: ['Sixteen steps in order. Understand it: prerequisites, intro to drones, how a drone works, drone physics. Simulate it: radio controllers, set up your simulator and simulator training. Build it: drone hardware, the parts catalog, the configurator, the workbench (multimeter, soldering, XT60 plugs and battery packs), wiring lessons and the wiring builder. Fly it: where to fly in India (airspace zones and rules), FPV piloting and PID tuning.'], links: ['/where-to-fly', '/prerequisites', '/intro', '/drone-lab/how-it-works', '/physics', '/simulator-setup', '/simulator-training', '/drone-hardware', '/catalog', '/drone-lab/configurator', '/workbench', '/wiring-lab/lessons', '/fpv-piloting', '/pid-tuning', '/workshops'] },
  // Academy pages: a signed-in member sees the full lesson; a search engine reads this summary.
  { path: '/prerequisites', title: 'Robots and Drones for Beginners: Types, Uses, Manned and Unmanned | EGIRE Robotics', description: 'The first step into drone technology: what a robot is, robots on land, at sea, in the air and in space, manned and unmanned, and every kind of drone in real photos. Free with sign-in.', h1: 'Prerequisites: robots and drones', priority: 0.7, body: ['What a robot is, where robots work, manned and unmanned vehicles, kinds of drones, what drones are used for, eVTOL aircraft, and how a military drone differs from a cruise missile.'], links: ['/intro'] },
  { path: '/radio-controllers', title: 'RadioMaster Radio Controllers Explained: Which One to Buy | EGIRE Robotics', description: 'Which radio controller for FPV drones, RC planes, helicopters, cars and boats: RadioMaster TX15, Pocket, Boxer, TX16S and MT12 compared, ELRS, long-range modules and telemetry.', h1: 'Radio controllers: which one, and how to use it', priority: 0.8, body: ['Kinds of radio: small gamepad, full size, large and pistol grip. Which one for a simulator, an FPV drone, an RC plane, a helicopter, a car or a boat.', 'RadioMaster T8L, Pocket, Boxer, TX15, GX12, TX16S MK3, MT8 and MT12 side by side: link, screen, module bay, weight and price.', 'ExpressLRS and 4-in-1 multi-protocol, 2.4 GHz and 900 MHz, long-range modules, antennas, telemetry, how to hold the sticks, and the failsafe test.'], links: ['/simulator-setup'] },
  { path: '/simulator-setup', title: 'Set Up an FPV Drone Simulator: PC, Uncrashed, Liftoff and Radio | EGIRE Robotics', description: 'Check if your computer can run Uncrashed or Liftoff, install it, connect your radio and test it in the browser, and learn how to sit and hold the sticks.', h1: 'Set up your simulator', priority: 0.7, body: ['Computer requirements for Uncrashed and Liftoff, installing them, connecting a radio as a USB joystick, sitting position and stick grip.'], links: ['/simulator-training'] },
  { path: '/simulator-training', title: 'FPV Simulator Training: From First Hover to Race Tracks | EGIRE Robotics', description: 'Ten levels of drone simulator practice, from a first hover to full racing tracks, with a clear pass mark for each and a checklist before you fly a real drone.', h1: 'Train in the simulator', priority: 0.7, body: ['Hover, square, figure 8, Acro mode, slalom, gates, laps, flips and full race tracks, each with a pass mark.'], links: ['/fpv-piloting'] },
  { path: '/intro', title: 'Intro to Drones: How a Drone Flies | EGIRE Robotics Academy', description: 'Start from zero: what a drone is, how it flies and what every part does. Free with sign-in.', h1: 'Intro to Drones', priority: 0.6, body: ['Start from zero: how a quadcopter flies and what every part does.'], links: ['/blog/fpv-drones-india'] },
  { path: '/physics', title: 'Drone Physics and Aerodynamics: 3D Lessons, Formulas and Maths | EGIRE Robotics', description: 'Learn how a drone flies with 3D animations: thrust, lift, drag, torque, frame balance, altitude, ground effect, battery time, a CPL-style ground class and the maths you need. Free with sign-in.', h1: 'How a drone really flies: the physics, the air and the maths', priority: 0.7, body: ['Six chapters with live 3D labs: forces and thrust, lift and drag, rotation and frame design, air, ground effect and battery, the ground class a commercial pilot studies (CPL), and the school maths you need with worked examples.'], links: [] },
  { path: '/where-to-fly', title: 'Where Can You Fly a Drone in India? Green, Yellow and Red Zones | EGIRE Robotics', description: 'How to read the Digital Sky airspace map, how high a drone may fly near an airport, which papers each drone needs, how to ask for permission, and the Drone Rules, 2021 in plain words.', h1: 'Where to fly a drone in India, and where not', priority: 0.8, body: ['Green zone: up to 120 m (400 ft) without permission, and up to 60 m (200 ft) between 8 and 12 km from an airport. Yellow zone: ask the air traffic control authority first. Red zone: only the Central Government can allow a flight.', 'The zone decides the height, the same for nano, micro, small, medium and large drones. The weight and the use decide the papers: drone number (UIN), pilot certificate, type certificate and insurance.', 'How to ask for permission on Digital Sky, how to get a UIN and a remote pilot certificate, temporary red zones, accidents, penalties, and the exception for colleges that do research.'], links: ['/fpv-piloting', '/blog/drone-rules-india'] },
  { path: '/fpv-piloting', title: 'FPV Piloting Course Online: Angle, Acro and 3D Modes | EGIRE Robotics', description: 'Learn FPV piloting with 3D lessons: flight modes, stick moves, loops, flips and race turns. Free with sign-in.', h1: 'FPV Piloting', priority: 0.8, body: ['Learn Angle, Acro and 3D modes, stick combinations, loops, flips and race moves on a 3D drone.'], links: ['/blog/fpv-drones-india'] },
  { path: '/pid-tuning', title: 'PID Tuning for FPV Drones, From Zero to Mastery | EGIRE Robotics', description: 'Learn PID from zero: do the sums by hand, tune a drone in a safe simulation, follow ten steps on a real one, read flight logs and write your own PID. Free with sign-in.', h1: 'PID, from zero to mastery', priority: 0.7, body: ['What P, I and D do, told with a car on a road. One turn of the control loop worked out by hand. A tuning lab with live charts.', 'Vibration, filters, feedforward and I-term relax. Ten steps to tune a real drone in Betaflight. Twelve signs of a bad tune with their repairs, and flight logs to solve.', 'A PID program in Arduino C++ and Python, other machines that use PID, and a final test.'], links: [] },
  { path: '/drone-hardware', title: 'Drone Hardware Explained: Frames, Motors, ESC and Radio | EGIRE Robotics', description: 'Why drone frames are carbon, why drones shake, why 6S cooks 4S motors and how a radio works, with 3D animations. Free with sign-in.', h1: 'Drone Hardware', priority: 0.7, body: ['Frames, vibration, power and radio explained with 3D animations.'], links: ['/blog/build-fpv-drone-india'] },
  { path: '/drone-lab/how-it-works', title: 'How a Drone Works: Interactive 3D Drone Lab | EGIRE Robotics', description: 'See how a drone works inside, in 2D and 3D. Free with sign-in.', h1: 'How a drone works', priority: 0.6, body: ['An interactive look inside a drone.'], links: [] },
  { path: '/drone-lab/configurator', title: 'FPV Drone Configurator: Build and Compare Drone Setups | EGIRE Robotics', description: 'Configure a drone and see live performance charts. Free with sign-in.', h1: 'Drone configurator', priority: 0.6, body: ['Choose parts and see thrust, weight and flight time.'], links: ['/blog/build-fpv-drone-india'] },
  { path: '/workbench', title: 'FPV Drone Soldering and Building Guide: Motors, ESC, ELRS, VTX, GPS | EGIRE Robotics', description: 'Learn to build an FPV drone: soldering temperature, ESC and flight controller data sheets, motors, ELRS receiver, DJI or analog VTX, GPS and battery packs, step by step in 3D.', h1: 'The workbench', priority: 0.6, body: ['Practise with a multimeter and a soldering station on screen, solder an XT60 battery plug in six steps, and see how six lithium-ion cells become one 6S battery, with the safety rules for each step.', 'Then build a drone: the right soldering temperature for each joint, how to read ESC and flight controller data sheets, which battery fits which ESC, and how to solder motors, the ESC to the flight controller, an ExpressLRS receiver, a DJI air unit or analog VTX, and a GPS.'], links: ['/academy', '/wiring-lab/lessons', '/drone-hardware'] },
  { path: '/wiring-lab/lessons', title: 'FPV Drone Wiring Lessons and Practice Builder | EGIRE Robotics', description: 'Learn how every wire connects on an FPV drone and practise on a builder that checks your work. Free with sign-in.', h1: 'Wiring Lab', priority: 0.6, body: ['Wiring lessons for each board and a practice builder.'], links: ['/blog/build-fpv-drone-india'] },
  { path: '/catalog', title: 'Drone Parts Guide: Which Motor, Propeller, ESC and Battery? | EGIRE Robotics', description: 'Choose every drone part with confidence: motor size and KV, propeller pitch, ESC amps and volts, LiPo, LiHV or Li-ion, from a tiny whoop to a VTOL with 2 kg of cargo.', h1: 'Parts catalog', priority: 0.7, body: ['Pick an aircraft, from a 65 mm whoop, a cinewhoop and a 5-inch freestyle drone to a 7-inch long range drone, a 10-inch carrier and a cargo VTOL, and read its whole parts list with the reason for each part.', 'Learn which motor size and KV suits which propeller, how to read propeller numbers, how many amps and volts an ESC must stand, when to take LiPo, LiHV or Li-ion batteries, and how to choose the flight controller, frame, video system, radio and GPS.', 'Plan a VTOL for 1 to 2 kg of cargo: lift motors, propellers, ESCs, battery and flight time.'], links: ['/drone-hardware', '/workbench', '/drone-lab/configurator'] },
  { path: '/training', title: 'Drone Courses and Programs in India | EGIRE Robotics', description: 'EGIRE Robotics courses and programs: FPV piloting, drone building, AI and robotics.', h1: 'Programs', priority: 0.7, body: ['Courses for students and colleges: what each covers and who it is for.'], links: ['/workshops'] },
]

export const faqs = (route) => route.post?.faq ?? []
