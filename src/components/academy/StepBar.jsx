import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, ChevronLeft } from 'lucide-react'
import { ACADEMY_PATH, ART, STEPS, stepAfter, stepById } from '@config/academy'
import { isDone } from '@lib/academyProgress'
import { useAcademyStore } from '@store/useAcademyStore'
import { small } from '@lib/img'
import styles from './StepBar.module.css'

// The strip under the site's header on a lab or the catalog: the way back to the roadmap, which step this is, and the next one.
// Moving on is what marks a lab as done, since a lab has no last slide.
export function StepBar({ id, sticky = true }) {
  const step = stepById(id)
  const next = stepAfter(step)
  const done = useAcademyStore((s) => isDone(s.record, step))
  const visit = useAcademyStore((s) => s.visit)
  const finishStep = useAcademyStore((s) => s.finishStep)
  useEffect(() => { visit(id) }, [id, visit])
  return (
    <nav className={styles.bar} data-sticky={sticky || undefined} aria-label="Academy path">
      <div className={`container ${styles.inner}`}>
        <Link to={ACADEMY_PATH} className={styles.back}><ChevronLeft size={18} aria-hidden="true" /> <span className={styles.backLabel}>Roadmap</span></Link>
        <p className={styles.where}>
          <span>{done && <Check size={14} aria-label="Done" />} Step {step.number} of {STEPS.length}</span>
          <b>{step.label}</b>
        </p>
        <Link to={next ? next.path : ACADEMY_PATH} onClick={() => finishStep(id)} className={styles.next} aria-label={next ? `Next step: ${next.label}` : 'Finish'}>
          <span className={styles.nextLabel}>{next ? <>Step {next.number}<span className={styles.nextName}>: {next.label}</span></> : 'Finish'}</span>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </nav>
  )
}

// The end of a page that scrolls: where to go now, with its picture.
// `finish` is false on a lesson, which is done when its chapters have been read.
export function NextStep({ id, finish = true }) {
  const step = stepById(id)
  const next = stepAfter(step)
  const finishStep = useAcademyStore((s) => s.finishStep)
  if (!next) return null
  return (
    <section className={`container ${styles.panelWrap}`} aria-label="Next step">
      <div className={styles.panel}>
        <img {...small(ART(next.art), 384)} alt="" loading="lazy" />
        <div>
          <p className={styles.panelStep}>Step {next.number} of {STEPS.length}</p>
          <h2>{next.label}</h2>
          <p>{next.text}</p>
          <Link to={next.path} onClick={finish ? () => finishStep(id) : undefined} className={styles.next}>Start step {next.number} <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  )
}
