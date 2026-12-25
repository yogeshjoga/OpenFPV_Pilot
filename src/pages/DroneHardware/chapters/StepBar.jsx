import { Pause, Play, RotateCcw } from 'lucide-react'
import styles from './RealParts.module.css'

// The steps of a build or a design as one list: press any step to see it on the 3D model and read why, or let it play by itself.
// And the box that says what a clicked part is. (The earlier version with Back and Next is in the backup folder.)
export function StepBar({ steps, list, play = 'Build it', again = 'Take apart' }) {
  const { step, setStep, playing, setPlaying, count } = steps
  const atEnd = step >= count - 1
  return (
    <div className={styles.steps}>
      <button
        type="button"
        className={styles.main}
        onClick={() => {
          if (atEnd) { setStep(0); setPlaying(false); return }
          setPlaying(!playing)
        }}
        aria-pressed={playing}
      >
        {atEnd ? <RotateCcw size={15} aria-hidden="true" /> : playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
        {atEnd ? again : playing ? 'Pause' : play}
      </button>
      <ol className={styles.list}>
        {list.map((s, i) => (
          <li key={s.title} data-now={i === step || undefined}>
            <button type="button" aria-expanded={i === step} onClick={() => { setPlaying(false); setStep(i) }}>{s.title}</button>
            {i === step && <p>{s.text}</p>}
          </li>
        ))}
      </ol>
    </div>
  )
}

export function Picked({ name, info, onClear }) {
  if (!name) return <p className={styles.pickHint}>Click any part in the 3D view to see what it is.</p>
  return (
    <div className={styles.picked}>
      <p>{info}</p>
      <button type="button" onClick={onClear}>Clear</button>
    </div>
  )
}

