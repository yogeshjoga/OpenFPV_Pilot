import PageWrapper from '@components/layout/PageWrapper'
import LessonDeck from '@components/lesson/LessonDeck.jsx'
import Learn from './sections/Learn.jsx'
import TuningLab from './sections/TuningLab.jsx'
import Parameters from './sections/Parameters.jsx'
import BetaflightGuide from './sections/BetaflightGuide.jsx'

const CHAPTERS = [
  { id: 'learn', title: 'Learn PID', Body: Learn },
  { id: 'tune', title: 'Tune it yourself', Body: TuningLab },
  { id: 'parameters', title: 'Every parameter', Body: Parameters },
  { id: 'betaflight', title: 'Betaflight', Body: BetaflightGuide },
]

export default function PidTuning() {
  return (
    <PageWrapper presentation>
      <LessonDeck course="Understand PID and tune a drone" chapters={CHAPTERS} note="Simulated with simple, typical numbers for learning. Always confirm a tune on the real drone, with the props on and a clear field." />
    </PageWrapper>
  )
}
