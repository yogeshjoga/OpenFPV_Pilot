import { useState } from 'react'
import { Options, Scene } from '@components/lesson/Scene.jsx'
import { Chapter } from '../../DroneHardware/parts.jsx'
import { FEES, rupees } from '../rules.js'
import { EGCA_LINK, MAP_LINK } from '../links.js'
import styles from '../WhereToFly.module.css'

// what a student may have to ask for: who decides, where, which form, what it costs, and the steps in order
const DESK = [
  {
    id: 'yellow', label: 'Fly in a yellow zone', zone: 'yellow',
    say: 'The people who guide aircraft in that airspace decide. Ask some days before, not on the morning of the flight.',
    facts: [['Who decides', 'Air traffic control: Airports Authority of India, Air Force, Navy or HAL'], ['Where', 'Digital Sky'], ['Fee', 'None in the rules'], ['Time', 'No fixed time in the rules']],
    steps: ['Look at the map. Write down the colour, the distance from the airport and the height you need.', 'Have your papers ready: the drone number, and a pilot certificate if your flight needs one.', 'Sign in on Digital Sky and make a flight plan. Draw the area on the map, as small as possible.', 'Enter the height, the date, the start and end time, the drone and the pilot. Say what the flight is for.', 'Send it, and wait for a clear yes in writing. No answer is not a yes.', 'On the day, look at the map again. Take the permission with you, and stay inside its area, height and time.'],
  },
  {
    id: 'red', label: 'Fly in a red zone', zone: 'red',
    say: 'Only the Central Government can allow it. For learning or fun, do not ask. Choose a green place.',
    facts: [['Who decides', 'Only the Central Government'], ['Where', 'Digital Sky'], ['Fee', 'None in the rules'], ['Time', 'No fixed time. Plan for a long wait']],
    steps: ['Ask yourself: can this work be done from a green place? If yes, move.', 'If not, the organisation that needs the flight should ask, not a student alone.', 'Ask the DGCA who has to agree for this exact place. It depends on what is protected there.', 'Send the request with the area, height, time, drone, pilot and the reason.', 'Wait for the written permission of the Central Government. A yes from a guard or a phone call does not count.', 'Fly exactly what is allowed, and nothing more.'],
  },
  {
    id: 'number', label: 'Drone number (UIN)', zone: 'green',
    say: 'The number belongs to one drone, like the number plate of a motorbike.',
    facts: [['Who decides', 'DGCA'], ['Where', 'eGCA portal of the DGCA'], ['Form', 'D-2'], ['Fee', rupees(FEES.number)]],
    steps: ['Ask the seller for the type certificate number, before you pay.', 'Write down the serial numbers of the drone, its flight controller and its radio.', 'Have your identity and address proof ready: a passport, or a voter card, ration card or driving licence.', 'Fill in Form D‑2 and pay the fee.', 'Write the number on the drone, so that a finder can bring it back.', 'New flight controller or radio? Update its serial number within seven days, and before you fly.', 'You sell, give away or lose the drone? Tell the DGCA with Form D‑3.'],
  },
  {
    id: 'pilot', label: 'Pilot certificate', zone: 'green',
    say: 'You get it from a training school that the DGCA has approved. The school sends the papers for you.',
    facts: [['Who may', 'Age 18 to 65, class 10 passed'], ['Where', 'Any approved training school'], ['Form', 'D-4, sent by the school'], ['Fee', `${rupees(FEES.pilot)}, and the price of the course`]],
    steps: ['Check that you are 18 to 65 years old and have passed class 10.', 'Choose a school from the list of the DGCA. Ask which weight class the course is for.', 'Finish the training: lessons on the ground and real flying.', 'Pass the tests of the school.', 'The school sends Form D‑4 within seven days.', 'You receive the certificate online. It is valid for ten years.'],
  },
  {
    id: 'type', label: 'Type certificate', zone: 'green',
    say: 'This one is for makers. It says that a whole model of drone was tested. As a buyer you only ask for its number.',
    facts: [['Who asks', 'The company that makes the drone'], ['Where', 'eGCA portal of the DGCA'], ['Form', 'D-1'], ['Fee', `${rupees(FEES.type)}, and the price of the test`]],
    steps: ['The maker fills in Form D‑1 and hands one drone to an approved test house.', 'The test house checks it and reports within 60 days.', 'The DGCA gives the certificate within 15 days after a good report.', 'Every drone of this model can now get its own number.'],
  },
]

export default function Ask() {
  const [id, setId] = useState('yellow')
  const d = DESK.find((o) => o.id === id)
  return (
    <Chapter id="ask" kicker="Chapter 4 · Permission" title="How to ask for permission" lead="Two websites belong to the DGCA. Digital Sky has the map and the flight permissions. The eGCA portal has drone numbers and certificates since 2025. Older pages still send you to Digital Sky for everything.">
      <Scene
        name="What do you need?"
        title="What do you need?"
        say={d.say}
        picture={(
          <div className={styles.desk} data-zone={d.zone} aria-live="polite">
            <h4>{d.label}, step by step</h4>
            <ol className={styles.steps}>{d.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          </div>
        )}
      >
        <Options label="What do you need?" options={DESK} value={id} onChange={setId} />
        <dl className={styles.facts}>{d.facts.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
        {['yellow', 'red'].includes(id)
          ? <a className={styles.link} href={MAP_LINK} target="_blank" rel="noreferrer">Open Digital Sky</a>
          : <a className={styles.link} href={EGCA_LINK} target="_blank" rel="noreferrer">Open the eGCA portal</a>}
      </Scene>
      <div className={styles.wide} data-lesson="The owner of the ground">
        <h3>The sky is not the only thing to ask for</h3>
        <div className={styles.cards}>
          <article><h4>The ground</h4><p>A green sky does not open the gate. Ask the owner of the field, or your college, in writing.</p></article>
          <article><h4>Other laws</h4><p>Wildlife parks, monuments, courts and the local police can have their own orders. They count too (rule 49).</p></article>
          <article><h4>People</h4><p>Do not film people in their homes or fly over a crowd. You may not put any person or thing in danger (rule 26).</p></article>
        </div>
      </div>
    </Chapter>
  )
}
