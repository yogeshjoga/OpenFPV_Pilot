// The Academy as one path: sixteen steps in four stages, in the order a student should take them:
// understand it, simulate it, build it, fly it.
// The roadmap page, the menu, the lessons and the step bar on the labs all read this list, so the order is decided in one place.
//   kind 'lesson'  a lesson page; its chapters are listed so the roadmap can link to each one (academy.test.mjs checks them against the page)
//   kind 'lab'     a tool to work with; `inside` says what is in it
// `art` is a picture in public/academy.

import { PICTURES } from '../lib/img.js'

export const ART = (name) => `/academy/${name}.webp${PICTURES}`

export const STAGES = [
  {
    id: 'understand',
    title: 'Understand it',
    text: 'What robots and drones are, what is inside one and why it stays in the air.',
    steps: [
      {
        id: 'prerequisites',
        kind: 'lesson',
        path: '/prerequisites',
        label: 'Prerequisites',
        text: 'Start here. Robots on land, at sea, in the air and on the Moon, manned and unmanned, and every kind of drone in real photos.',
        art: 'robot_worlds',
        chapters: [
          { id: 'robots', title: 'What is a robot?', art: 'robot_worlds' },
          { id: 'places', title: 'Robots everywhere', art: 'robot_worlds' },
          { id: 'manned', title: 'Manned and unmanned', art: 'sim_desk' },
          { id: 'kinds', title: 'Kinds of drones', art: 'hero_quad' },
          { id: 'jobs', title: 'What drones do', art: 'heavy_lift' },
          { id: 'defence', title: 'Drones and defence', art: 'radio_link' },
        ],
      },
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
        kind: 'lesson', // was a 'lab': pages/DroneLesson
        path: '/drone-lab/how-it-works',
        label: 'How a Drone Works',
        text: 'Build a drone part by part, see how the radio sticks move it, then fly it yourself.',
        art: 'exploded',
        chapters: [
          { id: 'build', title: 'Build it', art: 'frame_assembly' },
          { id: 'screws', title: 'Screws and tools', art: 'sc_2' },
          { id: 'sticks', title: 'The radio sticks', art: 'radio_top' },
          { id: 'fly', title: 'Fly it yourself', art: 'hover_box' },
        ],
      },
      {
        id: 'physics',
        kind: 'lesson',
        path: '/physics',
        label: 'Drone Physics',
        text: 'The physics and the aerodynamics of your drone, taught with live 3D animations you can change.',
        art: 'four_forces',
        chapters: [
          { id: 'forces', title: 'Forces and thrust', art: 'four_forces' },
          { id: 'rotation', title: 'Rotation and frame design', art: 'torque_yaw' },
          { id: 'wings', title: 'Lift, drag and flying forward', art: 'blade_section' },
          { id: 'air', title: 'Air, ground and battery', art: 'ground_effect' },
          { id: 'ground-class', title: 'Ground class (CPL)', art: 'airspace' },
          { id: 'maths', title: 'The maths you need', art: 'prop_pitch' },
        ],
      },
    ],
  },
  {
    id: 'simulate',
    title: 'Simulate it',
    text: 'Choose a radio, set up a simulator at home and practise, from your first hover to full race tracks. Crashing is free here.',
    steps: [
      {
        id: 'radio',
        kind: 'lesson',
        path: '/radio-controllers',
        label: 'Radio Controllers',
        text: 'Which radio to buy for drones, planes, helicopters, cars and boats, RadioMaster side by side, long-range modules, telemetry, and how to hold it.',
        art: 'rg_full',
        chapters: [
          { id: 'what', title: 'What a radio does', art: 'rg_full' },
          { id: 'kinds', title: 'Which kind for what?', art: 'rg_pistol' },
          { id: 'radiomaster', title: 'The RadioMaster family', art: 'rg_large' },
          { id: 'link', title: 'ELRS and long-range modules', art: 'rg_module' },
          { id: 'telemetry', title: 'Telemetry', art: 'rg_small' },
          { id: 'use', title: 'Hold it and use it', art: 'rg_thumb' },
        ],
      },
      {
        id: 'sim-setup',
        kind: 'lesson',
        path: '/simulator-setup',
        label: 'Set Up Your Simulator',
        text: 'Check your computer, install Uncrashed or Liftoff, connect your radio, and learn to sit and hold the sticks well.',
        art: 'sim_setup',
        chapters: [
          { id: 'computer', title: 'Your computer', art: 'sim_setup' },
          { id: 'software', title: 'The software', art: 'sim_desk' },
          { id: 'controller', title: 'The controller', art: 'rg_full' },
          { id: 'posture', title: 'Sit well, hold it well', art: 'sit_good' },
        ],
      },
      {
        id: 'sim-training',
        kind: 'lesson',
        path: '/simulator-training',
        label: 'Simulator Training',
        text: 'Ten levels, from hovering in a box to racing against the clock. Tick each one when you pass it.',
        art: 'track_race',
        chapters: [
          { id: 'first-flights', title: 'First flights', art: 'hover_box' },
          { id: 'acro', title: 'Acro and first gates', art: 'track_gates' },
          { id: 'race-tracks', title: 'Race tracks', art: 'track_race' },
          { id: 'ready', title: 'Ready for a real drone?', art: 'preflight' },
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
        kind: 'lesson', // was a 'lab': the older catalog is now its last chapter
        path: '/catalog',
        label: 'Parts Catalog',
        text: 'Which motor, propeller, ESC and battery, and when? From a tiny whoop to a VTOL that carries 2 kg.',
        art: 'preflight',
        chapters: [
          { id: 'pick', title: 'Pick your aircraft', art: 'hero_quad' },
          { id: 'motors', title: 'Motors', art: 'motor_exploded' },
          { id: 'propellers', title: 'Propellers', art: 'prop_pitch' },
          { id: 'esc', title: 'ESC', art: 'esc_board' },
          { id: 'batteries', title: 'Batteries', art: 'pk_6' },
          { id: 'flight-controller', title: 'Flight controller', art: 'fc_board' },
          { id: 'frame', title: 'Frame', art: 'frame_assembly' },
          { id: 'video', title: 'Video', art: 'vd_digital' },
          { id: 'radio', title: 'Radio and GPS', art: 'radio_link' },
          { id: 'vtol', title: 'VTOL with cargo', art: 'heavy_lift' },
          { id: 'look-up', title: 'Look it up', art: 'far_parts' },
        ],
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
        id: 'workbench',
        kind: 'lesson',
        path: '/workbench',
        label: 'The Workbench',
        text: 'Two builds in one lesson. Make a battery, then solder a whole drone: motors, ESC, receiver, video and GPS. Read it before you start wiring.',
        art: 'wb_bench',
        chapters: [
          { id: 'tools', title: 'Your workbench', art: 'wb_bench' },
          { id: 'meter', title: 'The multimeter', art: 'pk_1' },
          { id: 'soldering', title: 'The soldering station', art: 'xt_2' },
          { id: 'xt60', title: 'Solder an XT60', art: 'xt_4' },
          { id: 'battery', title: 'Build a battery', art: 'pk_5' },
          { id: 'iron', title: 'The right iron and heat', art: 'bd_tips' },
          { id: 'sheets', title: 'Read the data sheet', art: 'esc_board' },
          { id: 'match', title: 'Match the battery', art: 'bd_5' },
          { id: 'motors', title: 'Solder the motors', art: 'bd_4' },
          { id: 'stack', title: 'Power, ESC and FC', art: 'bd_6' },
          { id: 'receiver', title: 'Solder the ELRS receiver', art: 'bd_rx' },
          { id: 'video', title: 'Solder DJI or analog video', art: 'bd_dji' },
          { id: 'gps', title: 'Solder the GPS', art: 'bd_gps' },
          { id: 'smoke', title: 'Use a smoke stopper', art: 'sm_front' },
          { id: 'power-up', title: 'First power and rules', art: 'bd_smoke' },
        ],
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
        art: 'bd_analog',
        inside: ['Add real parts and join them pad to pad', 'See what is missing and what would burn', 'Share your finished build'],
      },
    ],
  },
  {
    id: 'fly',
    title: 'Fly it',
    text: 'Now the real drone. First learn where you may fly. Then go through the modes and moves again, outdoors, and tune it to fly the way you like.',
    steps: [
      {
        id: 'airspace',
        kind: 'lesson',
        path: '/where-to-fly',
        label: 'Where to Fly',
        text: 'Green, yellow and red zones on the Digital Sky map, how high each drone may fly, how to ask for permission, and all the DGCA rules in plain words.',
        art: 'airspace',
        chapters: [
          { id: 'zones', title: 'Green, yellow and red', art: 'airspace' },
          { id: 'map', title: 'Read the Digital Sky map', art: 'job_survey' },
          { id: 'drones', title: 'Which drone, how high, which papers', art: 'heavy_lift' },
          { id: 'ask', title: 'How to ask for permission', art: 'classroom' },
          { id: 'rules', title: 'All the rules in plain words', art: 'preflight' },
        ],
      },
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
        text: 'From zero to mastery: understand P, I and D, tune a drone, read a flight log and write your own PID.',
        art: 'gyro_axes',
        chapters: [
          { id: 'learn', title: 'Learn PID', art: 'gyro_axes' },
          { id: 'maths', title: 'Work it out by hand', art: 'fc_board' },
          { id: 'tune', title: 'Tune it yourself', art: 'hover_box' },
          { id: 'deep', title: 'Tune a real drone', art: 'track_gates' },
          { id: 'signs', title: 'Read the signs', art: 'sim_view' },
          { id: 'master', title: 'Make it yours', art: 'ai_board' },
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
