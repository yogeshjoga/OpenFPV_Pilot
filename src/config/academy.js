// The Academy as one path: ten steps in three stages, in the order a student should take them.
// The roadmap page, the menu, the lessons and the step bar on the labs all read this list, so the order is decided in one place.
//   kind 'lesson'  a slide lesson; its chapters are listed so the roadmap can link to each one (academy.test.mjs checks them against the page)
//   kind 'lab'     a tool to work with; `inside` says what is in it
// `art` is a picture in public/academy.

export const ART = (name) => `/academy/${name}.webp`

export const STAGES = [
  {
    id: 'understand',
    title: 'Understand it',
    text: 'What a drone is, what is inside it and why it stays in the air.',
    steps: [
      {
        id: 'intro',
        kind: 'lesson',
        path: '/intro',
        label: 'Intro to Drones',
        text: 'Meet the five classes of FPV drone, what each one is for, and the companies that make them.',
        art: 'cinewhoop',
        chapters: [
          { id: 'types', title: 'Types of drones', art: 'cinewhoop' },
          { id: 'brands', title: 'Major brands', art: 'preflight' },
        ],
      },
      {
        id: 'how-it-works',
        kind: 'lab',
        path: '/drone-lab/how-it-works',
        label: 'How a Drone Works',
        text: 'Build a drone part by part, see how the radio sticks move it, then fly it yourself.',
        art: 'exploded',
        inside: ['Twelve parts, added one by one', 'The radio sticks: throttle, yaw, pitch and roll', 'A physics lab with live charts in 3D'],
      },
      {
        id: 'physics',
        kind: 'lesson',
        path: '/physics',
        label: 'Drone Physics',
        text: 'How a drone really flies, taught with live 3D animations you can change.',
        art: 'four_forces',
        chapters: [
          { id: 'forces', title: 'Forces and thrust', art: 'four_forces' },
          { id: 'wings', title: 'Lift, drag and flying forward', art: 'blade_section' },
          { id: 'rotation', title: 'Rotation and frame design', art: 'torque_yaw' },
          { id: 'air', title: 'Air, ground and battery', art: 'ground_effect' },
          { id: 'ground-class', title: 'Ground class (CPL)', art: 'airspace' },
          { id: 'maths', title: 'The maths you need', art: 'prop_pitch' },
        ],
      },
    ],
  },
  {
    id: 'build',
    title: 'Build it',
    text: 'Get to know every part, choose your own and connect them without mistakes.',
    steps: [
      {
        id: 'hardware',
        kind: 'lesson',
        path: '/drone-hardware',
        label: 'Drone Hardware',
        text: 'Why frames are carbon, why drones shake, why 6S cooks 4S motors, and how a radio works.',
        art: 'esc_board',
        chapters: [
          { id: 'frame', title: 'Frame', art: 'frame_assembly' },
          { id: 'vibration', title: 'Vibration', art: 'stack_exploded' },
          { id: 'power', title: 'Motors and power', art: 'motor_exploded' },
          { id: 'real-parts', title: 'Real parts', art: 'exploded' },
          { id: 'design', title: 'How we designed them', art: 'esc_board' },
          { id: 'radio', title: 'Radio', art: 'radio_link' },
          { id: 'story', title: 'The story', art: 'fc_board' },
        ],
      },
      {
        id: 'catalog',
        kind: 'lab',
        path: '/catalog',
        label: 'Parts Catalog',
        text: 'Compare motors, frames, cameras and more, with real specifications.',
        art: 'preflight',
        inside: ['Motors, propellers, ESCs and batteries', 'Frames and flight controllers', 'Video systems and radio control'],
      },
      {
        id: 'configurator',
        kind: 'lab',
        path: '/drone-lab/configurator',
        label: 'Drone Configurator',
        text: 'Pick the motors, propellers, battery and video system for a 5-inch drone and see how it would fly.',
        art: 'frame_assembly',
        inside: ['Choose every part yourself', 'Live thrust, weight and flight time', 'See what fits together and what does not'],
      },
      {
        id: 'wiring-lessons',
        kind: 'lab',
        path: '/wiring-lab/lessons',
        label: 'Wiring Lessons',
        text: 'Solder a drone on a realistic bench, power it up, and learn from what burns.',
        art: 'power_wiring',
        inside: ['Guided lessons, starting with the battery', 'Hints and answers when you are stuck', 'Power up to test your work'],
      },
      {
        id: 'wiring-builder',
        kind: 'lab',
        path: '/wiring-lab/practice',
        label: 'Wiring Builder',
        text: 'Now wire a whole drone on your own, on a builder that checks your work.',
        art: 'video_wiring',
        inside: ['Add real parts and join them pad to pad', 'See what is missing and what would burn', 'Share your finished build'],
      },
    ],
  },
  {
    id: 'fly',
    title: 'Fly it',
    text: 'Learn the sticks one mode at a time, then tune the drone to fly the way you like.',
    steps: [
      {
        id: 'piloting',
        kind: 'lesson',
        path: '/fpv-piloting',
        label: 'FPV Piloting',
        text: 'Learn Angle, Acro and 3D modes, the stick moves, loops, flips and race turns on a 3D drone.',
        art: 'course',
        chapters: [
          { id: 'modes', title: 'Flight modes', art: 'angle_acro' },
          { id: 'training', title: 'Train each mode', art: 'indoor_hover' },
          { id: 'loops', title: 'Sticks and loops', art: 'figure8' },
          { id: 'mind', title: 'Hands and head', art: 'sim_desk' },
          { id: 'fast', title: 'Flying fast', art: 'course' },
          { id: 'moves', title: 'Race moves and stunts', art: 'tricks' },
        ],
      },
      {
        id: 'pid',
        kind: 'lesson',
        path: '/pid-tuning',
        label: 'PID Tuning',
        text: 'Understand P, I and D, then tune a drone yourself in a safe simulation.',
        art: 'gyro_axes',
        chapters: [
          { id: 'learn', title: 'Learn PID', art: 'gyro_axes' },
          { id: 'tune', title: 'Tune it yourself', art: 'hover_box' },
          { id: 'parameters', title: 'Every parameter', art: 'motor_mix' },
          { id: 'betaflight', title: 'Betaflight', art: 'betaflight' },
        ],
      },
    ],
  },
]

export const ACADEMY_PATH = '/academy'

// every step in order, each with its number and its stage
export const STEPS = STAGES.flatMap((stage) => stage.steps.map((step) => ({ ...step, stage: stage.id, stageTitle: stage.title })))
  .map((step, i) => ({ ...step, number: i + 1 }))

export const stepById = (id) => STEPS.find((s) => s.id === id)
export const stepByPath = (path) => STEPS.find((s) => s.path === path)
export const stepAfter = (step) => STEPS[step.number] ?? null
export const stepBefore = (step) => STEPS[step.number - 2] ?? null
