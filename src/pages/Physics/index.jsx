import { Link } from 'react-router-dom'
import { PHYSICS_SECTIONS } from '@data/physicsData.jsx'
import PageWrapper from '@components/layout/PageWrapper'
import LessonDeck from '@components/lesson/LessonDeck.jsx'
import useDocumentMeta from '@lib/useDocumentMeta'
import Forces from './chapters/Forces.jsx'
import Wings from './chapters/Wings.jsx'
import Rotation from './chapters/Rotation.jsx'
import Air from './chapters/Air.jsx'
import Pilot from './chapters/Pilot.jsx'
import Maths from './chapters/Maths.jsx'

const CHAPTERS = [
  { id: 'forces', title: 'Forces and thrust', Body: Forces },
  { id: 'wings', title: 'Lift, drag and flying forward', Body: Wings },
  { id: 'rotation', title: 'Rotation and frame design', Body: Rotation },
  { id: 'air', title: 'Air, ground and battery', Body: Air },
  { id: 'ground-class', title: 'Ground class (CPL)', Body: Pilot },
  { id: 'maths', title: 'The maths you need', Body: Maths },
]

// the earlier topic notes are still there, linked from each chapter's first slide
const NOTES = (
  <>
    Earlier topic notes: {PHYSICS_SECTIONS.flatMap((s) => s.topics.slice(0, 1).map((t) => (
      <Link key={t.id} to={`/physics/${s.id}/${t.id}`}>{s.title}</Link>
    ))).reduce((acc, el, i) => (i === 0 ? [el] : [...acc, ' · ', el]), [])}
  </>
)

export default function Physics() {
  useDocumentMeta('Drone Physics and Aerodynamics: 3D Lessons, Formulas and Maths | EGIRE Robotics', 'Learn the physics and aerodynamics of drones with 3D animations: thrust, lift, drag, torque, frame balance, altitude, ground effect, battery time, a CPL-style ground class and the maths you need.')
  return (
    <PageWrapper presentation>
      <LessonDeck course="How a drone really flies" chapters={CHAPTERS} note={NOTES} />
    </PageWrapper>
  )
}
