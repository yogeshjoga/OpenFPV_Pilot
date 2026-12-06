import PageWrapper from '@components/layout/PageWrapper'
import LessonDeck from '@components/lesson/LessonDeck.jsx'
import useDocumentMeta from '@lib/useDocumentMeta'
import Frame from './chapters/Frame.jsx'
import Vibration from './chapters/Vibration.jsx'
import Power from './chapters/Power.jsx'
import RealParts from './chapters/RealParts.jsx'
import Design from './chapters/Design.jsx'
import Radio from './chapters/Radio.jsx'
import Story from './chapters/Story.jsx'

const CHAPTERS = [
  { id: 'frame', title: 'Frame', Body: Frame },
  { id: 'vibration', title: 'Vibration', Body: Vibration },
  { id: 'power', title: 'Motors and power', Body: Power },
  { id: 'real-parts', title: 'Real parts', Body: RealParts },
  { id: 'design', title: 'How we designed them', Body: Design },
  { id: 'radio', title: 'Radio', Body: Radio },
  { id: 'story', title: 'The story', Body: Story },
]

export default function DroneHardware() {
  useDocumentMeta('Drone Hardware from Scratch | EGIRE Robotics', 'Animated lessons on how drone hardware works: carbon fibre frames, vibration and resonance, motors, ESCs and power, real motor, prop and quad CAD models you can build in 3D, how our prop, motor, ESC, flight controller and frame were designed, and radio from 2.4 GHz to LoRa chirps.')
  return (
    <PageWrapper presentation>
      <LessonDeck course="How a drone's hardware really works" chapters={CHAPTERS} />
    </PageWrapper>
  )
}
