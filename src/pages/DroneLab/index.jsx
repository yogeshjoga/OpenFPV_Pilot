import { Navigate, useParams } from 'react-router-dom'
import { Box, SlidersHorizontal } from 'lucide-react'
import PageWrapper from '@components/layout/PageWrapper'
// import LabTabs from '@components/common/LabTabs' // the two tools are now two steps of the Academy path, joined by the step bar
import { NextStep, StepBar } from '@components/academy/StepBar'
import useDocumentMeta from '@lib/useDocumentMeta'
import HowItWorks from '@pages/HowItWorks'
// import DroneLesson from '@pages/DroneLesson' // the lesson before HowItWorks, kept in its folder
import DroneConfigurator from '@pages/DroneConfigurator'

// Two tools on one page: learn how a drone works, then build and test your own.
const TABS = {
  'how-it-works': {
    step: 'how-it-works',
    to: '/drone-lab/how-it-works',
    text: 'How it works',
    icon: Box,
    title: 'How a Drone Works | EGIRE Robotics',
    description: 'Build an FPV drone part by part, learn the radio sticks, fly it, and explore the physics lab with live charts.',
    // View: DroneLesson,
    Page: HowItWorks, // a whole lesson page, with its own menu and title
  },
  configurator: {
    step: 'configurator',
    to: '/drone-lab/configurator',
    text: 'Configurator',
    icon: SlidersHorizontal,
    title: 'Drone Configurator | EGIRE Robotics',
    description: 'Pick the motors, propellers, battery and video system for a 5-inch freestyle drone and see how it would fly.',
    View: DroneConfigurator,
  },
}

export default function DroneLab() {
  const { tab = 'how-it-works' } = useParams()
  const current = TABS[tab]
  useDocumentMeta(current?.title ?? TABS['how-it-works'].title, current?.description)
  if (!current) return <Navigate to="/drone-lab" replace />
  if (current.Page) return <current.Page />
  const { View } = current
  return (
    <PageWrapper quiet>
      {/* <LabTabs label="Drone lab" tabs={Object.values(TABS)} /> */}
      <StepBar id={current.step} />
      <View embedded />
      <NextStep id={current.step} />
    </PageWrapper>
  )
}
