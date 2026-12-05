import PageWrapper from '@components/layout/PageWrapper'
import LessonDeck from '@components/lesson/LessonDeck.jsx'
import useDocumentMeta from '@lib/useDocumentMeta'
import Frame from './chapters/Frame.jsx'
import Vibration from './chapters/Vibration.jsx'
import Power from './chapters/Power.jsx'
import Radio from './chapters/Radio.jsx'
import Story from './chapters/Story.jsx'

const CHAPTERS = [
  { id: 'frame', title: 'Frame', Body: Frame },
  { id: 'vibration', title: 'Vibration', Body: Vibration },
  { id: 'power', title: 'Motors and power', Body: Power },
  { id: 'radio', title: 'Radio', Body: Radio },
  { id: 'story', title: 'The story', Body: Story },
]

export default function DroneHardware() {
  useDocumentMeta('Drone Hardware from Scratch | EGIRE Robotics', 'Animated lessons on how drone hardware works: carbon fibre frames, vibration and resonance, motors, ESCs and power, and radio from 2.4 GHz to LoRa chirps.')
  return (
    <PageWrapper presentation>
      <LessonDeck course="How a drone's hardware really works" chapters={CHAPTERS} />
    </PageWrapper>
  )
}
