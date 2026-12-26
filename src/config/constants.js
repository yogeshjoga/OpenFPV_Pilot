export const APP_NAME = 'EGIREROBOTICS'
export const APP_TAGLINE = 'Fly Beyond Limits'
export const APP_DESCRIPTION =
  'A premium learning platform to build, tune, and fly FPV drones, from zero to first freestyle flight.'

import navConfig from './navConfig.json'
import { PROFILES } from './social.js'
import { ACADEMY_PATH, STEPS } from './academy.js'


export const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Programs', path: '/workshops' },
  ...(navConfig.showAcademyNav ? [{
    label: 'Academy',
    path: ACADEMY_PATH,
    // the fourteen steps of the path in order, one column to a stage (see academy.js), then the ways to learn with a coach
    subLinks: [
      ...STEPS.map((s) => ({ group: s.stageTitle, label: s.label, path: s.path, number: s.number })),
      { group: 'With a coach', label: 'Workshops', path: '/workshops' },
      { group: 'With a coach', label: 'Courses', path: '/training' },
    ],
    // The earlier menu, kept for reference:
    // Learn: Intro to Drones, Physics, FPV Piloting, PID Tuning, Drone Hardware (Frame, vibration, power, radio)
    // Practise: Drone Lab (How it works, configurator), Wiring Lab (Lessons, practice builder)
    // Explore: Catalog, Courses
    minLevel: 1,
  }] : []),
  { label: 'Gallery', path: '/gallery' },
  // Hidden for now: students do not need it. The page still works at /builder and will get a link from another place later.
  // { label: 'FPV Quote', path: '/builder' },
  { label: 'Blog', path: '/blog' },
  { label: 'Research', path: '/research' },
  { label: 'About', path: '/about' },
  { label: 'Enquire', path: '/enquire' },
  { label: 'Login', path: '/login' },
]


export const PRODUCT_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'frames', label: 'Frames' },
  { id: 'motors', label: 'Motors' },
  { id: 'flight-controllers', label: 'Flight Controllers' },
  { id: 'cameras', label: 'Cameras' },
  { id: 'props', label: 'Propellers' },
  { id: 'goggles', label: 'Goggles' },
]

// Official profile links. Edit them in social.js; an empty one is shown in the footer as "soon" and is not clickable,
// so visitors are never sent to a generic home page.
export const SOCIAL_LINKS = PROFILES

/** A WhatsApp chat link with the message already typed. It works on computers (WhatsApp Web or the app) and phones. */
export const whatsappHref = (message) => `https://wa.me/919110566354?text=${encodeURIComponent(message)}`

export const WHATSAPP = {
  display: '+91 9110566354',
  href: whatsappHref('Hello EGIRE Robotics, I would like to know more about your workshops.'),
}

// Starting prices shown on the site
export const FEES = { workshopFrom: '₹7,999', demo: '₹2,999' }

export const CONTACT_EMAIL = 'contact@egirerobotics.com'
export const SUPPORT_EMAIL = 'support@egirerobotics.com'
export const CONTACT_PHONE = { display: '+91 8500126104', href: 'tel:+918500126104' }

// Three.js / R3F scene defaults
export const SCENE_DEFAULTS = {
  cameraFov: 50,
  cameraPosition: [0, 0, 5],
  ambientIntensity: 0.5,
  pointLightIntensity: 2,
}
