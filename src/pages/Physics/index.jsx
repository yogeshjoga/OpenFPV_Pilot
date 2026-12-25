import { Link } from 'react-router-dom'
import { PHYSICS_SECTIONS } from '@data/physicsData.jsx'
import PageWrapper from '@components/layout/PageWrapper'
import LessonPage from '@components/lesson/LessonPage.jsx'
import useDocumentMeta from '@lib/useDocumentMeta'
import TwoSciences from './TwoSciences.jsx'
import Forces from './chapters/Forces.jsx'
import Wings from './chapters/Wings.jsx'
import Rotation from './chapters/Rotation.jsx'
import Air from './chapters/Air.jsx'
import Pilot from './chapters/Pilot.jsx'
import Maths from './chapters/Maths.jsx'

// Two chapters of physics (forces and motion), then two of aerodynamics (what the air does), then the pilot's side of it.
const CHAPTERS = [
  { id: 'forces', title: 'Forces and thrust', Body: Forces, track: 'Physics: forces and motion' },
  { id: 'rotation', title: 'Rotation and frame design', Body: Rotation, track: 'Physics: forces and motion' },
  { id: 'wings', title: 'Lift, drag and flying forward', Body: Wings, track: 'Aerodynamics: working with air' },
  { id: 'air', title: 'Air, ground and battery', Body: Air, track: 'Aerodynamics: working with air' },
  { id: 'ground-class', title: 'Ground class (CPL)', Body: Pilot, track: 'Go further' },
  { id: 'maths', title: 'The maths you need', Body: Maths, track: 'Go further' },
]

// the earlier topic notes are still there, linked at the end of the page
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
    <PageWrapper quiet>
      <LessonPage course="How a drone really flies" chapters={CHAPTERS} intro={<TwoSciences />} note={NOTES} />
    </PageWrapper>
  )
}
