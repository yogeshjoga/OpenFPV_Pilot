import PageWrapper from '@components/layout/PageWrapper'
import LessonPage from '@components/lesson/LessonPage.jsx'
import useDocumentMeta from '@lib/useDocumentMeta'
import Zones from './chapters/Zones.jsx'
import ReadMap from './chapters/ReadMap.jsx'
import Drones from './chapters/Drones.jsx'
import Ask from './chapters/Ask.jsx'
import Rules from './chapters/Rules.jsx'

const CHAPTERS = [
  { id: 'zones', title: 'Green, yellow and red', Body: Zones },
  { id: 'map', title: 'Read the Digital Sky map', Body: ReadMap },
  { id: 'drones', title: 'Which drone, how high, which papers', Body: Drones },
  { id: 'ask', title: 'How to ask for permission', Body: Ask },
  { id: 'rules', title: 'All the rules in plain words', Body: Rules },
]

export default function WhereToFly() {
  useDocumentMeta('Where Can You Fly a Drone in India? Green, Yellow and Red Zones | EGIRE Robotics', 'Read the Digital Sky airspace map, know how high you may fly near an airport, which papers your drone needs, how to ask for permission, and all the Drone Rules, 2021 in plain words.')
  return (
    <PageWrapper quiet>
      <LessonPage course="Where to fly" chapters={CHAPTERS} note="A plain summary of India's Drone Rules, 2021. It is not legal advice. Before every flight the Digital Sky map and the DGCA decide. EGIRE Robotics has no link with the DGCA." />
    </PageWrapper>
  )
}
