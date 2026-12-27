import { useState } from 'react'
import { Labelled } from '@components/lesson/Pictures.jsx'
import { ART } from '@config/academy'
import { Choices, Lab } from '../parts.jsx'

// Look at a real part from more than one side, with the names of its pieces. views: [{ id, label, alt, says, labels }], pictures 1000 x 650
export function LookLab({ title, idea, ask, views, notice }) {
  const [at, setAt] = useState(views[0].id)
  const now = views.find((v) => v.id === at)
  return (
    <Lab
      title={title}
      idea={idea}
      figure={<Labelled key={at} studio src={ART(at)} alt={now.alt} labels={now.labels} width={1000} height={650} />}
      caption={now.says}
      controls={<Choices label={ask} options={views} value={at} onChange={setAt} />}
      notice={notice}
    />
  )
}
