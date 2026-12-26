import PageWrapper from '@components/layout/PageWrapper'
import LessonPage from '@components/lesson/LessonPage.jsx'
import { Check } from '@components/lesson/Scene.jsx'
import { Chapter } from '../DroneHardware/parts.jsx'
import useDocumentMeta from '@lib/useDocumentMeta'
import { SOURCES } from '@data/partGuide'
import Pick from './guide/Pick.jsx'
import Motors from './guide/Motors.jsx'
import Propellers from './guide/Propellers.jsx'
import Escs from './guide/Escs.jsx'
import Batteries from './guide/Batteries.jsx'
import { FlightControllers, Frames, Radio, Video } from './guide/Boards.jsx'
import Vtol from './guide/Vtol.jsx'
import Reference from './Reference.jsx'
import { Wide } from './guide/bits.jsx'
import styles from './guide/Guide.module.css'

// How to choose every part of a drone, from a tiny whoop to a VTOL with cargo.
// The older catalog, with its cards and tables, is the last chapter (Reference.jsx).

function PickChapter() {
  return (
    <Chapter id="pick" kicker="Chapter 1 · Start here" title="First the aircraft, then the parts" lead="Every part depends on the others. So choose what you want to fly, and the size of its propeller. The rest follows from there.">
      <Pick />
    </Chapter>
  )
}

function MotorChapter() {
  return (
    <Chapter id="motors" kicker="Chapter 2 · Motors" title="Which motor, and when" lead="Two numbers on the motor say almost everything: its size and its KV.">
      <Motors />
      <Check
        questions={[
          { ask: 'You move a 2700 KV motor from 4S to 6S. What happens?', options: ['It gets stronger and stays cool', 'It turns far too fast and can burn', 'Nothing, KV does not depend on volts'], right: 1, why: 'KV × volts gives the speed. Six cells turn it 1.5 times as fast.', hint: 'Multiply the KV by the volts of both batteries.' },
          { ask: 'Which motor swings a 10-inch propeller?', options: ['1404, 3600 KV', '2207, 1900 KV', '3110, 900 KV'], right: 2, why: 'A long blade needs much iron and a slow, strong turn.', hint: 'Big propeller: wide stator, low KV.' },
        ]}
        remember={['The name is the iron core: width, then height, in millimetres.', 'Big propeller, low KV. Small propeller, high KV.', 'More cells, less KV.']}
      />
    </Chapter>
  )
}

function PropChapter() {
  return (
    <Chapter id="propellers" kicker="Chapter 3 · Propellers" title="Which propeller, and when" lead="The cheapest part of the drone changes how it flies more than any other.">
      <Propellers />
      <Check
        questions={[
          { ask: 'What does the 4.3 in 5.1 × 4.3 × 3 mean?', options: ['The weight in grams', 'How far it would move forward in one turn, in inches', 'The size of the hole'], right: 1, why: 'That is the pitch. More pitch flies faster and needs more amps.', hint: 'Think of a screw going into wood.' },
          { ask: 'You want to fly as far as possible with a 7-inch drone. How many blades?', options: ['Two', 'Four', 'Six'], right: 0, why: 'Two blades disturb the air least, so the battery lasts longest.', hint: 'Every extra blade flies through the air that the others have stirred up.' },
        ]}
        remember={['Diameter × pitch × blades.', 'Large and slow for lifting and range.', 'A chipped propeller goes into the bin.']}
      />
    </Chapter>
  )
}

function EscChapter() {
  return (
    <Chapter id="esc" kicker="Chapter 4 · ESC" title="Which ESC: check amps and volts" lead="The ESC carries all the power to the motors. If it is too weak, it burns, often in the air.">
      <Escs />
      <Check
        questions={[
          { ask: 'Your motor pulls up to 38 A. Which ESC?', options: ['35 A for each motor', '45 A or more for each motor', '160 A for each motor, because there are four'], right: 1, why: 'Take the highest amps of one motor and add at least 20%.', hint: 'The number on the ESC is for one motor, not for all four.' },
          { ask: 'The page says “2 to 4S”. May you plug in 6S if you fly gently?', options: ['Yes, for short flights', 'Yes, with a capacitor', 'No, it burns at once'], right: 2, why: 'The full voltage is there from the first moment, before any motor turns.', hint: 'Flying gently lowers the amps. Does it lower the volts?' },
        ]}
        remember={['Amps: at least 20% more than one motor can pull.', 'Volts: the cell count of your battery or higher.', 'Always solder the capacitor.']}
      />
    </Chapter>
  )
}

function BatteryChapter() {
  return (
    <Chapter id="batteries" kicker="Chapter 5 · Batteries" title="LiPo, LiHV or Li-ion?" lead="Some batteries are sprinters and some run a marathon. Choose by the flight, not by the price.">
      <Batteries />
      <Check
        questions={[
          { ask: 'How many amps may a 1500 mAh, 80C battery give?', options: ['80 A', '120 A', '1500 A'], right: 1, why: '1.5 Ah × 80 = 120 A.', hint: 'Turn mAh into Ah first: 1500 mAh is 1.5 Ah.' },
          { ask: 'Your friend puts a Li-ion pack on a 5-inch freestyle drone. What happens in the first punch?', options: ['It flies longer and better', 'The voltage sinks at once and the drone falls', 'The motors turn backwards'], right: 1, why: 'Li-ion cannot give 100 A and more. The volts sink, and the electronics may switch off.', hint: 'Compare the C numbers of Li-ion and LiPo.' },
          { ask: 'When may you charge a battery to 4.35 V for each cell?', options: ['Only when the label says LiHV', 'Always, it just fills up more', 'Only in winter'], right: 0, why: 'A normal LiPo is damaged above 4.2 V and can catch fire.', hint: 'Look at the full voltage of each kind.' },
        ]}
        remember={['LiPo for power, Li-ion for distance, LiHV for tiny drones.', 'C × Ah = amps.', 'Land at about 3.5 V for each LiPo cell. Store at 3.8 V.']}
      />
    </Chapter>
  )
}

function BrainChapter() {
  return (
    <Chapter id="flight-controller" kicker="Chapter 6 · Flight controller" title="Which flight controller?" lead="It holds the drone level thousands of times each second. Choose it by the holes, the ports and the program.">
      <FlightControllers />
    </Chapter>
  )
}

function FrameChapter() {
  return (
    <Chapter id="frame" kicker="Chapter 7 · Frame" title="Which frame?" lead="The propeller sets the size, and the job sets the shape.">
      <Frames />
      <Check
        questions={[
          { ask: 'You film with a 7-inch drone and see propellers in the picture. Which frame helps?', options: ['Deadcat', 'X', 'Ducts'], right: 0, why: 'Its front arms point to the sides, out of the view.', hint: 'Watch the light blue view in the drawing.' },
          { ask: 'An F7 flight controller has holes 30.5 mm apart. The frame has only 20 mm holes. What now?', options: ['Drill new holes in the board', 'Take a board with 20 mm holes', 'Fix it with tape'], right: 1, why: 'Holes must match. A board with a drilled hole is a broken board.', hint: 'Copper runs through the whole board.' },
        ]}
        remember={['Propeller first, then the frame.', 'Compare the holes of motor, ESC and flight controller before you buy.']}
      />
    </Chapter>
  )
}

function VideoChapter() {
  return (
    <Chapter id="video" kicker="Chapter 8 · Video" title="Which camera and video link?" lead="It is your eye in the air. It also is often the most expensive part.">
      <Video />
    </Chapter>
  )
}

function RadioChapter() {
  return (
    <Chapter id="radio" kicker="Chapter 9 · Radio and GPS" title="Which radio, receiver and GPS?" lead="The link that must never fail, and the parts that bring the drone home if it does.">
      <Radio />
    </Chapter>
  )
}

function VtolChapter() {
  return (
    <Chapter id="vtol" kicker="Chapter 10 · VTOL" title="A VTOL that carries 1 to 2 kg" lead="VTOL means vertical take-off and landing. It needs no runway, and it flies far. Here everything you learned comes together.">
      <Vtol />
      <Check
        questions={[
          { ask: 'A VTOL weighs 8 kg. How much should its four lift motors lift together?', options: ['8 kg', 'About 16 kg', 'About 80 kg'], right: 1, why: 'About twice the weight, so 4 kg for each motor.', hint: 'With exactly its weight it could only just hang in the air.' },
          { ask: 'Why does it fly farther than a multirotor with the same battery?', options: ['The wing carries it, so it needs less power', 'It has five motors', 'Its battery is lighter'], right: 0, why: 'In cruise the lift motors stand still. One motor only has to push the drag away.', hint: 'Watch the power number when it changes over.' },
        ]}
        remember={['Lift = 2 × the take-off weight.', 'Hover short, fly on the wing.', 'Volts, amps and KV follow the same rules as on a tiny whoop.']}
      />
    </Chapter>
  )
}

function LookUpChapter() {
  return (
    <Chapter id="look-up" kicker="Chapter 11 · Look it up" title="Every kind of part" lead="Types, words and tables to come back to while you shop.">
      <Reference />
      <Wide name="Sources" title="Where the numbers come from" say="Read them yourself. Makers change their parts, so the data sheet of your part has the last word.">
        <ul className={styles.sources}>{SOURCES.map(([name, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{name}</a></li>)}</ul>
      </Wide>
    </Chapter>
  )
}

const CHAPTERS = [
  { id: 'pick', title: 'Pick your aircraft', Body: PickChapter },
  { id: 'motors', title: 'Motors', Body: MotorChapter },
  { id: 'propellers', title: 'Propellers', Body: PropChapter },
  { id: 'esc', title: 'ESC', Body: EscChapter },
  { id: 'batteries', title: 'Batteries', Body: BatteryChapter },
  { id: 'flight-controller', title: 'Flight controller', Body: BrainChapter },
  { id: 'frame', title: 'Frame', Body: FrameChapter },
  { id: 'video', title: 'Video', Body: VideoChapter },
  { id: 'radio', title: 'Radio and GPS', Body: RadioChapter },
  { id: 'vtol', title: 'VTOL with cargo', Body: VtolChapter },
  { id: 'look-up', title: 'Look it up', Body: LookUpChapter },
]

export default function Catalog() {
  useDocumentMeta('Drone Parts Guide: Which Motor, Propeller, ESC and Battery? | EGIRE Robotics', 'Choose every drone part with confidence: motor size and KV, propeller pitch, ESC amps and volts, LiPo, LiHV or Li-ion, from a tiny whoop to a VTOL with 2 kg of cargo.')
  return (
    <PageWrapper quiet>
      <LessonPage course="Parts catalog" chapters={CHAPTERS} note="The pictures are our own 3D models, drawn to scale beside each other. Numbers marked “about” are for planning: they get you to the right shelf, and the data sheet of the part decides." />
    </PageWrapper>
  )
}
