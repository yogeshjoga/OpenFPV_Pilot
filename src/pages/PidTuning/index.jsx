import PageWrapper from '@components/layout/PageWrapper'
import LessonPage from '@components/lesson/LessonPage.jsx'
import Learn from './sections/Learn.jsx'
import Maths from './sections/Maths.jsx'
import TuningLab from './sections/TuningLab.jsx'
import Deep from './sections/Deep.jsx'
import Signs from './sections/Signs.jsx'
import Master from './sections/Master.jsx'
import Parameters from './sections/Parameters.jsx'
import BetaflightGuide from './sections/BetaflightGuide.jsx'

const CHAPTERS = [
  { id: 'learn', title: 'Learn PID', Body: Learn, track: 'Start at zero' },
  { id: 'maths', title: 'Work it out by hand', Body: Maths, track: 'Start at zero' },
  { id: 'tune', title: 'Tune it yourself', Body: TuningLab, track: 'Practise' },
  { id: 'deep', title: 'Tune a real drone', Body: Deep, track: 'Practise' },
  { id: 'signs', title: 'Read the signs', Body: Signs, track: 'Practise' },
  { id: 'master', title: 'Make it yours', Body: Master, track: 'Mastery' },
  { id: 'parameters', title: 'Every parameter', Body: Parameters, track: 'Look it up' },
  { id: 'betaflight', title: 'Betaflight', Body: BetaflightGuide, track: 'Look it up' },
]

export default function PidTuning() {
  return (
    <PageWrapper quiet>
      <LessonPage course="PID, from zero to mastery" chapters={CHAPTERS} note="Simulated with simple, typical numbers for learning. Always confirm a tune on the real drone, with the props on and a clear field." />
    </PageWrapper>
  )
}
