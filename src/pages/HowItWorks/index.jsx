import PageWrapper from '@components/layout/PageWrapper'
import LessonPage from '@components/lesson/LessonPage.jsx'
import { Check } from '@components/lesson/Scene.jsx'
import { Chapter } from '../DroneHardware/parts.jsx'
import useDocumentMeta from '@lib/useDocumentMeta'
import Build from './Build.jsx'
import FlyIt from './FlyIt.jsx'
import Screws from './Screws.jsx'
import Sticks from './Sticks.jsx'

// How a drone works, on our own 5-inch drone: put it together, screw it, learn the sticks, fly it.
// The lesson before this one is kept in pages/DroneLesson.

function BuildChapter() {
  return (
    <Chapter id="build" kicker="Chapter 1 · Build it" title="Put a drone together, part by part" lead="Scroll down and the drone builds itself beside you. Each step says what the part is for, what you need, what to do and what to check.">
      <Build />
      <Check
        questions={[
          { ask: 'Why do the propellers go on last?', options: ['They are the easiest to lose', 'A test with propellers on can hurt you', 'They are the heaviest part'], right: 1, why: 'A motor can start by surprise during a test. Without a propeller it only hums.', hint: 'Think about the first time a motor turns on your table.' },
          { ask: 'What is a smoke stopper for?', options: ['It limits the current when a wire is wrong', 'It cools the ESC', 'It blows away solder smoke'], right: 0, why: 'It sits between battery and drone, so a short circuit does not burn the board.', hint: 'You use it the first time you plug in the battery.' },
          { ask: 'Which board drives the motors?', options: ['The flight controller', 'The receiver', 'The ESC'], right: 2, why: 'The flight controller decides, and the ESC sends the strong current to the motors.', hint: 'It is at the bottom of the stack, nearest the motor wires.' },
        ]}
        remember={['Motors, then boards, then solder, then test. Propellers and battery come last.', 'Plus to plus, minus to minus. Look twice before power.', 'No propellers while you work on the table.']}
      />
    </Chapter>
  )
}

function ScrewsChapter() {
  return (
    <Chapter id="screws" kicker="Chapter 2 · Screws" title="Screws: small parts, big damage" lead="A drone shakes thousands of times a minute. The right screw, put in the right way, keeps it in one piece.">
      <Screws />
    </Chapter>
  )
}

function SticksChapter() {
  return (
    <Chapter id="sticks" kicker="Chapter 3 · The sticks" title="Two sticks, four movements" lead="This is Mode 2, the layout most pilots use. Watch the stick, the drone and the four motors together.">
      <Sticks />
      <Check
        questions={[
          { ask: 'You want to fly forward. What does the drone do first?', options: ['It climbs', 'It leans its nose down', 'It turns around'], right: 1, why: 'It leans, and then a part of its push points backwards and moves it ahead.', hint: 'Watch the rear motors when the right stick goes up.' },
          { ask: 'The drone hangs in the air, leaning steadily. Which motors work hardest?', options: ['The rear ones', 'The front ones', 'All about the same'], right: 2, why: 'The motors only differ while the lean is changing. To hold a lean they are equal.', hint: 'The rear motors speed up at the start only.' },
        ]}
        remember={['Left stick: up and down, and turning on the spot.', 'Right stick: lean and move.', 'First the drone leans, then it moves.']}
      />
    </Chapter>
  )
}

function FlyChapter() {
  return (
    <Chapter id="fly" kicker="Chapter 4 · Fly it" title="Now fly it yourself" lead="Fly the drone and see what happens on the charts.">
      <FlyIt />
    </Chapter>
  )
}

const CHAPTERS = [
  { id: 'build', title: 'Build it', Body: BuildChapter },
  { id: 'screws', title: 'Screws and tools', Body: ScrewsChapter },
  { id: 'sticks', title: 'The radio sticks', Body: SticksChapter },
  { id: 'fly', title: 'Fly it yourself', Body: FlyChapter },
]

export default function HowItWorks() {
  useDocumentMeta('How a Drone Works: Build and Fly One in 3D | EGIRE Robotics', 'Put a real 5-inch FPV drone together part by part in 3D, learn which screws to use, see what the radio sticks do and fly it yourself.')
  return (
    <PageWrapper quiet>
      <LessonPage course="How a drone works" chapters={CHAPTERS} note="The drone, its motors, boards and propellers are our own 3D design files. The simulated drone levels itself, like a real one in Angle mode, and its numbers are rounded for learning." />
    </PageWrapper>
  )
}
