import { useState } from 'react'
import { Options, Scene } from '@components/lesson/Scene.jsx'
import { AIRCRAFT, SIZES } from '@data/partGuide'
import { Shot, Table, Wide } from './bits.jsx'
import styles from './Guide.module.css'

// Start with the aircraft: choose one and read its whole shopping list.
export default function Pick() {
  const [id, setId] = useState('five')
  const craft = AIRCRAFT.find((a) => a.id === id)
  return (
    <>
      <Scene
        name="Pick your aircraft"
        title="What do you want to fly?"
        say={craft.say}
        picture={<Shot key={id} name={`fly_${id}`} alt={`${craft.name} with its parts named`} />}
      >
        <Options label="Aircraft" options={AIRCRAFT.map((a) => ({ id: a.id, label: a.name, note: a.note }))} value={id} onChange={setId} />
      </Scene>
      <dl className={styles.list} aria-label={`Parts for the ${craft.name}`} aria-live="polite">
        {Object.entries(craft.parts).map(([part, [what, why]]) => (
          <div key={part}><dt>{part}</dt><dd><b>{what}</b>{why}</dd></div>
        ))}
      </dl>
      <Wide name="Every size in one table" title="Every size in one table" say="Find your propeller size. The motor, the KV and the battery stand in the same row, because they belong together.">
        <Table label="Parts for each drone size" head={['Aircraft', 'Cells', 'Motor', 'KV', 'Battery', 'Weight without battery']} rows={SIZES.map((r) => r.map((c) => c || 'depends on the build'))} />
      </Wide>
    </>
  )
}
