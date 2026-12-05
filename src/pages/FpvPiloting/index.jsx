import { Brain, Flag, Gauge, GraduationCap, Repeat, SlidersHorizontal } from 'lucide-react'
import PageWrapper from '@components/layout/PageWrapper'
import LessonDeck from '@components/lesson/LessonDeck.jsx'
import useDocumentMeta from '@lib/useDocumentMeta'
import Modes from './sections/Modes.jsx'
import Training from './sections/Training.jsx'
import Loops from './sections/Loops.jsx'
import Mind from './sections/Mind.jsx'
import Fast from './sections/Fast.jsx'
import Moves from './sections/Moves.jsx'
import styles from './FpvPiloting.module.css'

// The course is six parts, shown as a presentation like the other Academy lessons: one topic to a slide.
const PARTS = [
  { id: 'modes', label: 'Flight modes', View: Modes },
  { id: 'training', label: 'Train each mode', View: Training },
  { id: 'loops', label: 'Sticks and loops', View: Loops },
  { id: 'mind', label: 'Hands and head', View: Mind },
  { id: 'fast', label: 'Flying fast', View: Fast },
  { id: 'moves', label: 'Race moves and stunts', View: Moves },
]

// the labs in this course size themselves from --lab-h; on a slide it is fixed, and the slide is then fitted to the screen
const CHAPTERS = PARTS.map((part) => ({
  id: part.id,
  title: part.label,
  Body: function Part() {
    const View = part.View
    return <div className={styles.inDeck}><View /></div>
  },
}))

export default function FpvPiloting() {
  useDocumentMeta('FPV Piloting | EGIRE Robotics', 'Learn FPV piloting: Angle, Acro and 3D modes on a 3D drone, training tasks for each mode, the 0, 8, 6 and 7 loops with animated sticks, muscle memory, focus, braking and flying at 100+ km/h, and race moves and stunts.')
  return (
    <PageWrapper presentation>
      <LessonDeck
        course="Learn to fly FPV, mode by mode"
        chapters={CHAPTERS}
        note="Learn in a simulator first, then fly in a large open area where it is legal and safe, away from people. The numbers here are simple models for learning."
      />
    </PageWrapper>
  )
}
