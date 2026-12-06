import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import styles from './RealParts.module.css'

// The Back / Play / Next bar, the step dots and the step's explanation; and the box that says what a clicked part is.
export function StepBar({ steps, list, play = 'Build it', again = 'Take apart' }) {
  const { step, setStep, playing, setPlaying, count } = steps
  const atEnd = step >= count - 1
  return (
    <div className={styles.steps}>
      <div className={styles.buttons}>
        <button type="button" onClick={() => { setPlaying(false); setStep(Math.max(0, step - 1)) }} disabled={step === 0} aria-label="Previous step">
          <ChevronLeft size={16} aria-hidden="true" />Back
        </button>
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
        <button type="button" onClick={() => { setPlaying(false); setStep(Math.min(count - 1, step + 1)) }} disabled={atEnd} aria-label="Next step">
          Next<ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
      <div className={styles.dots} aria-hidden="true">
        {list.map((s, i) => (
          <button key={s.title} type="button" tabIndex={-1} data-on={i <= step || undefined} data-now={i === step || undefined} onClick={() => { setPlaying(false); setStep(i) }} title={s.title} />
        ))}
      </div>
      <p className={styles.now} aria-live="polite">
        <span>{step === 0 ? 'Start' : `Step ${step} of ${count - 1}`}</span>
        <b>{list[step].title}</b>
      </p>
      <p className={styles.why}>{list[step].text}</p>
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

