import { useMemo, useState } from 'react'
import { Check, Options } from '@components/lesson/Scene.jsx'
import { Readout, Slider } from '../../DroneHardware/parts.jsx'
import { zieglerNichols } from '../byHand.js'
import { BEYOND, CODE, CODE_NOTES, EXAM, EXAM_REMEMBER, USES } from '../data/mastery.js'
import { Block, Section, WordTable } from '../shared.jsx'
import styles from './Mastery.module.css'

function Program() {
  const [lang, setLang] = useState('arduino')
  const [note, setNote] = useState('error')
  const code = CODE[lang]
  const [from, to] = code.marks[note]
  return (
    <div className={styles.program}>
      <div className={styles.notes}>
        <Options label="Language" options={Object.entries(CODE).map(([id, c]) => ({ id, label: c.label }))} value={lang} onChange={setLang} />
        <ol>
          {CODE_NOTES.map((n) => (
            <li key={n.id} data-on={n.id === note || undefined}>
              <button type="button" aria-pressed={n.id === note} onClick={() => setNote(n.id)}>{n.title}</button>
              {n.id === note && <p>{n.text}</p>}
            </li>
          ))}
        </ol>
      </div>
      <pre className={styles.code} tabIndex={0} aria-label={`A PID controller in ${code.label}`}>
        <code>{code.lines.map((line, i) => <span key={i} data-on={(i >= from && i <= to) || undefined}>{line || ' '}{'\n'}</span>)}</code>
      </pre>
    </div>
  )
}

function Ultimate() {
  const [ku, setKu] = useState(10)
  const [tu, setTu] = useState(0.5)
  const z = useMemo(() => zieglerNichols(ku, tu), [ku, tu])
  return (
    <div className={styles.ultimate}>
      <ol className={styles.plain}>
        <li>Set I and D to zero.</li>
        <li>Raise P slowly, until the machine swings evenly and does not stop. This P is Ku.</li>
        <li>Measure the time of one full swing. This is Tu.</li>
        <li>The table of Ziegler and Nichols, from 1942, gives you the first numbers.</li>
      </ol>
      <div>
        <Slider label="Ku: P when it swings evenly" value={ku} min={1} max={50} step={1} onChange={setKu} />
        <Slider label="Tu: time of one swing" value={tu} min={0.1} max={5} step={0.1} onChange={setTu} format={(v) => `${v.toFixed(1)} s`} />
        <Readout items={[{ label: 'Kp = 0.6 × Ku', value: z.kp.toFixed(1) }, { label: 'Ki = 1.2 × Ku ÷ Tu', value: z.ki.toFixed(1) }, { label: 'Kd = 0.075 × Ku × Tu', value: z.kd.toFixed(2) }]} />
      </div>
      <p className={styles.safety}><b>Not for a drone in the air.</b> A drone that swings without end falls out of the sky and burns its motors. Use this for a heater, a wheel or a tank, and stay at the switch. The numbers are a start, and often a bit wild, so lower P afterwards.</p>
    </div>
  )
}

export default function Master() {
  return (
    <Section id="master" kicker="Level 6 · The master" title="Make it yours" intro="You have mastered PID when you can build one, use it on a machine that nobody has tuned for you, and explain what you did.">
      <Block title="Write your own PID" intro="Eighteen lines are enough. Click a note, and its lines light up. You fill in three things: how to read your target, how to read your sensor, and how to drive your motor.">
        <Program />
        <p className={styles.aside}><b>Try it on the table first.</b> One small motor with a sensor, or a line-following robot, teaches you more than a day of reading, and it cannot fall out of the sky. Before the first turn, set “last” to what the sensor reads now, so that D does not kick at the start.</p>
      </Block>

      <Block title="PID is everywhere" intro="The same sums run in most machines that hold something steady. Look at which of the three letters each one needs.">
        <WordTable head={['Machine', 'Wants to', 'Reads', 'Moves', 'Letters']} rows={USES.map((u) => [u.name, u.want, u.reads, u.moves, u.terms])} />
      </Block>

      <Block title="Find numbers for a machine nobody has tuned" intro="Without any defaults to start from, engineers use a recipe.">
        <Ultimate />
      </Block>

      <Block title="What comes after PID" intro="Good words to know, and to look up when you are ready.">
        <ul className={styles.tiles} data-five>{BEYOND.map((b) => <li key={b.name}><b>{b.name}</b><p>{b.text}</p></li>)}</ul>
      </Block>

      <Check title="Final test" rememberTitle="You are a master when you can" questions={EXAM} remember={EXAM_REMEMBER} />
    </Section>
  )
}
