import { useState } from 'react'
import PageWrapper from '@components/layout/PageWrapper'
import LessonPage from '@components/lesson/LessonPage.jsx'
import { Check, Options, Scene } from '@components/lesson/Scene.jsx'
import { Labelled } from '@components/lesson/Pictures.jsx'
import { ART } from '@config/academy'
import { Chapter } from '../DroneHardware/parts.jsx'
import useDocumentMeta from '@lib/useDocumentMeta'
import Multimeter from './Multimeter.jsx'
import SolderLab from './SolderLab.jsx'
import { GpsChapter, IronChapter, MatchChapter, MotorsChapter, PowerChapter, ReceiverChapter, SheetsChapter, StackChapter, TwoTracks, VideoChapter } from './DroneBuild.jsx'
import { StopperChapter } from './SmokeStopper.jsx'
import { PackMaker, PackStory, Xt60Story } from './Stories.jsx'
import styles from './Workbench.module.css'

/* ---- 1. the bench ---- */

// to: the edge of the tool its arrow points at, in percent of the picture (see Labelled in Pictures.jsx)
const TOOLS = [
  { id: 'station', label: 'Soldering station', to: [18, 26], say: 'A hot tip in a safe stand. You set the temperature. The brass wool cleans the tip.' },
  { id: 'solder', label: 'Solder', to: [43, 30], say: 'A thin metal wire that melts at about 183 °C. It has flux inside, which helps it flow. The kind with lead is easiest to learn with, so wash your hands afterwards.' },
  { id: 'flux', label: 'Flux', to: [54, 34], say: 'A paste that cleans the metal while you heat it. If solder will not stick, add a little flux.' },
  { id: 'fan', label: 'Fume fan', to: [66.8, 26], say: 'It pulls the smoke away from your face. The smoke comes from the flux, and you should not breathe it.' },
  { id: 'drivers', label: 'Hex drivers', row: 'bottom', to: [25.5, 79.5], say: 'For the screws. Use good ones that fit exactly: 1.5, 2 and 2.5 mm fit most drone screws.' },
  { id: 'cutters', label: 'Side cutters', row: 'bottom', to: [50.5, 75], say: 'They cut wires and strip the plastic off thin ones.' },
  { id: 'glasses', label: 'Safety glasses', row: 'bottom', to: [67.5, 73.5], say: 'Wear them every time. Hot solder can spit, and a cut wire end flies fast.' },
  { id: 'meter', label: 'Multimeter', row: 'bottom', to: [82, 60.5], say: 'Your eyes for electricity. It shows voltage, and it beeps when two points are joined.' },
]

function Bench() {
  const [id, setId] = useState('station')
  const t = TOOLS.find((x) => x.id === id)
  return (
    <Scene
      name="What is on the bench"
      title="Know your tools"
      say={<><b>{t.label}.</b> {t.say}</>}
      picture={<Labelled src={ART('wb_bench')} width={900} height={BENCH_H} alt="A workbench with a soldering station, solder, flux, a fan, a multimeter, hex drivers, side cutters and safety glasses" labels={TOOLS.map((x) => ({ text: x.label, row: x.row, to: x.to, tone: x.id === id ? 'good' : undefined }))} />}
    >
      <Options label="Tool" value={id} onChange={setId} options={TOOLS} />
    </Scene>
  )
}
const BENCH_H = 481

function Safety() {
  return (
    <div className={styles.rules} data-lesson="Six rules before you start">
      <h3>Six rules before you start</h3>
      <ul>
        <li><b>Glasses on, hair tied back.</b> Solder is hot enough to burn at once.</li>
        <li><b>The iron is always in its stand</b> when it is not in your hand.</li>
        <li><b>No battery while you solder.</b> Unplug it first, every time.</li>
        <li><b>Propellers off</b> as long as the drone is on the table.</li>
        <li><b>Batteries burn.</b> Work on a surface that cannot, with a bucket of sand near you.</li>
        <li><b>Not alone.</b> Do your first soldering and any battery work with a trainer beside you.</li>
      </ul>
    </div>
  )
}

function ToolsChapter() {
  return (
    <Chapter id="tools" kicker="Start here · 1" title="Your workbench" lead="You will do three jobs here: measure, solder and build. First meet the tools.">
      <TwoTracks />
      <Bench />
      <Safety />
    </Chapter>
  )
}

/* ---- 2 to 5 ---- */

function MeterChapter() {
  return (
    <Chapter id="meter" kicker="Start here · 2" title="The multimeter" lead="You cannot see electricity, but you can measure it. This meter behaves like a real one, and here a mistake costs nothing.">
      <Multimeter />
      <Check
        questions={[
          { ask: 'You want to know how full a battery is. Where does the dial go?', options: ['Continuity', 'DC voltage', '10 A'], right: 1, why: 'A battery is direct current, and voltage tells you how full it is.', hint: 'The other two would short-circuit it or upset the meter.' },
          { ask: 'The meter beeps between battery plus and minus on a board without a battery. What now?', options: ['Good, plug in the battery', 'Stop and look for the short'], right: 1, why: 'Plus and minus are joined. Find the solder blob or the loose thread first.', hint: 'A beep means joined by metal.' },
          { ask: 'A full 6S battery shows about...', options: ['25.2 V', '12.6 V', '6 V'], right: 0, why: 'Six cells times 4.2 V.', hint: 'One full cell has 4.2 V.' },
        ]}
        remember={['Black probe in COM. Red probe in V Ω.', 'Voltage: battery on. Continuity and ohms: battery off.', 'Never use the 10 A setting straight across a battery.']}
      />
    </Chapter>
  )
}

function SolderChapter() {
  return (
    <Chapter id="soldering" kicker="Start here · 3" title="The soldering station" lead="Soldering is not glueing. You heat both parts, and then the solder runs to the heat by itself.">
      <SolderLab />
      <Check
        questions={[
          { ask: 'Where do you feed the solder?', options: ['Onto the tip of the iron', 'Into the hot pad and wire'], right: 1, why: 'If the pad melts it, the pad is hot enough to hold it.', hint: 'On the tip it melts, but it does not stick to the pad.' },
          { ask: 'Why does the XT60 need a hotter iron than a motor pad?', options: ['Its metal is thicker and carries the heat away', 'Its solder is different'], right: 0, why: 'More metal takes more heat before it reaches the melting point.', hint: 'Compare a thin coin and a thick key.' },
        ]}
        remember={['Heat the pad and the wire, then add the solder.', 'Good joint: shiny, smooth, sloping sides.', 'In and out in a few seconds on a small pad.']}
      />
    </Chapter>
  )
}

function Xt60Chapter() {
  return (
    <Chapter id="xt60" kicker="Build a battery · 1" title="Solder an XT60" lead="Six steps, always in this order. It is the joint with the most current in the whole drone.">
      <Xt60Story />
    </Chapter>
  )
}

function PackChapter() {
  return (
    <Chapter id="battery" kicker="Build a battery · 2" title="Build a lithium-ion battery" lead="How six cells become one 6S battery. Learn it here first, and build it only with a trainer. A mistake with these cells can start a fire that water does not stop quickly.">
      <PackStory />
      <PackMaker />
      <Check
        questions={[
          { ask: 'Why do we not solder on a cell?', options: ['Solder does not stick to steel', 'The heat damages the cell inside', 'It looks bad'], right: 1, why: 'A spot weld is over in milliseconds, so the inside stays cool.', hint: 'What does an iron at 400 °C do to the layers inside?' },
          { ask: 'How many balance wires does a 6S pack have?', options: ['6', '7', '12'], right: 1, why: 'One at the minus end, then one after each of the six cells.', hint: 'Think of fence posts: six gaps need how many posts?' },
        ]}
        remember={['Same cells, same voltage.', 'In a row: more volts. Side by side: more capacity and current.', 'Weld cells. Never solder on them.', 'Charge as Li-ion, never leave it alone.']}
      />
    </Chapter>
  )
}

const CHAPTERS = [
  { id: 'tools', title: 'Your workbench', Body: ToolsChapter, track: 'Start here' },
  { id: 'meter', title: 'The multimeter', Body: MeterChapter, track: 'Start here' },
  { id: 'soldering', title: 'The soldering station', Body: SolderChapter, track: 'Start here' },
  { id: 'xt60', title: 'Solder an XT60', Body: Xt60Chapter, track: 'Build a battery' },
  { id: 'battery', title: 'Build a battery', Body: PackChapter, track: 'Build a battery' },
  { id: 'iron', title: 'The right iron and heat', Body: IronChapter, track: 'Build a drone' },
  { id: 'sheets', title: 'Read the data sheet', Body: SheetsChapter, track: 'Build a drone' },
  { id: 'match', title: 'Match the battery', Body: MatchChapter, track: 'Build a drone' },
  { id: 'motors', title: 'Solder the motors', Body: MotorsChapter, track: 'Build a drone' },
  { id: 'stack', title: 'Power, ESC and FC', Body: StackChapter, track: 'Build a drone' },
  { id: 'receiver', title: 'Solder the ELRS receiver', Body: ReceiverChapter, track: 'Build a drone' },
  { id: 'video', title: 'Solder DJI or analog video', Body: VideoChapter, track: 'Build a drone' },
  { id: 'gps', title: 'Solder the GPS', Body: GpsChapter, track: 'Build a drone' },
  { id: 'smoke', title: 'Use a smoke stopper', Body: StopperChapter, track: 'Build a drone' },
  { id: 'power-up', title: 'First power and rules', Body: PowerChapter, track: 'Build a drone' },
]

export default function Workbench() {
  useDocumentMeta('FPV Drone Soldering and Building Guide: Motors, ESC, ELRS, VTX, GPS | EGIRE Robotics', 'Learn to build an FPV drone: soldering temperature, ESC and flight controller data sheets, motors, ELRS receiver, DJI or analog VTX, GPS and battery packs, step by step in 3D.')
  return (
    <PageWrapper quiet>
      <LessonPage course="The workbench" chapters={CHAPTERS} note="The meter and the soldering station on this page are teaching models. Real tools, cells and plugs differ, so follow the maker's instructions and the data sheet, and work with a trainer until you are sure." />
    </PageWrapper>
  )
}
