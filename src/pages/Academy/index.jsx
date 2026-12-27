import { Link } from 'react-router-dom'
import { Check, ChevronDown } from 'lucide-react'
import PageWrapper from '@components/layout/PageWrapper'
import WorkshopInvite from '@components/sections/workshopInvite/WorkshopInvite'
import useDocumentMeta from '@lib/useDocumentMeta'
import { ART, STAGES, STEPS, stepById } from '@config/academy'
import { currentStep, isDone, resumePath, started } from '@lib/academyProgress'
import { useAcademyStore } from '@store/useAcademyStore'
import { useAuthStore } from '@store/useAuthStore'
import { small } from '@lib/img'
import styles from './Academy.module.css'

const GATE_ON = import.meta.env.VITE_MEMBER_GATE === 'on'

// The home of the Academy: the whole path on one page, with the student's place on it.
export default function Academy() {
  useDocumentMeta('Drone Academy: Learn to Build and Fly a Drone Step by Step | EGIRE Robotics', 'Understand it, simulate it, build it, fly it: a step-by-step path from your first look at a robot to flying and tuning your own drone. Free with sign-in.')
  const record = useAcademyStore((s) => s.record)
  const reset = useAcademyStore((s) => s.reset)
  const signedIn = useAuthStore((s) => s.status === 'ready')
  const current = currentStep(record)
  const doneCount = STEPS.filter((s) => isDone(record, s)).length
  const begun = started(record)

  return (
    <PageWrapper>
      <WorkshopInvite />
      <div className={styles.page}>
        <section className={styles.hero}>
          <div className={`container ${styles.heroInner}`}>
            <div className={styles.heroText}>
              <h1 className={styles.title}>Learn to build and fly a drone, one step at a time</h1>
              <p className={styles.lead}>
                Understand it, simulate it, build it, then fly it for real. {STEPS.length} steps in order, and each one uses what you learned before.
              </p>
              {current ? (
                <div className={styles.go}>
                  <Link to={resumePath(record, current)} className={styles.primary}>
                    {begun ? `Continue step ${current.number}: ${current.label}` : `Start step 1: ${current.label}`}
                  </Link>
                  {!begun && <a href="#understand" className={styles.secondary}>See all {STEPS.length} steps</a>}
                </div>
              ) : (
                <div className={styles.go}>
                  <Link to="/workshops" className={styles.primary}>Now fly with a coach</Link>
                </div>
              )}
              {GATE_ON && !signedIn && <p className={styles.small}>The steps open after you sign in. Registering is free and takes a minute.</p>}
            </div>
            <img className={styles.heroArt} src={ART('hero_quad')} width="1400" height="729" alt="A 5-inch FPV drone with orange propellers and a battery on top" fetchPriority="high" />
          </div>
          <nav className="container" aria-label="All the steps">
            <ol className={styles.strip}>
              {STAGES.map((stage) => (
                <li key={stage.id} style={{ '--n': stage.steps.length }}>
                  <a href={`#${stage.id}`} className={styles.stripStage}>{stage.title}</a>
                  <ol>
                    {stage.steps.map(({ id }) => {
                      const step = stepById(id)
                      const done = isDone(record, step)
                      return (
                        <li key={id}>
                          <a href={`#step-${id}`} data-state={done ? 'done' : step === current ? 'current' : undefined} title={step.label} aria-label={`Step ${step.number}: ${step.label}${done ? ', done' : ''}`}>
                            {done ? <Check size={14} aria-hidden="true" /> : step.number}
                          </a>
                        </li>
                      )
                    })}
                  </ol>
                </li>
              ))}
            </ol>
            {begun && <p className={styles.count}>{doneCount} of {STEPS.length} steps done</p>}
          </nav>
        </section>

        {STAGES.map((stage) => (
          <section key={stage.id} id={stage.id} className={`container ${styles.stage}`} aria-labelledby={`${stage.id}-title`}>
            <header className={styles.stageHead}>
              <h2 id={`${stage.id}-title`}>{stage.title}</h2>
              <p>{stage.text}</p>
            </header>
            <ol className={styles.route}>
              {stage.steps.map(({ id }) => <Step key={id} step={stepById(id)} record={record} current={current} />)}
            </ol>
          </section>
        ))}

        <section className={styles.coach} aria-labelledby="coach-title">
          <div className={`container ${styles.coachInner}`}>
            <img src={ART('build_lab')} width="900" height="626" alt="A class of students building drones at workbenches with an instructor" loading="lazy" />
            <div>
              <h2 id="coach-title">Want to build and fly one with a coach next to you?</h2>
              <p>The path teaches you the ideas. In a workshop you use them on a simulator and a real drone, with an instructor beside you.</p>
              <div className={styles.go}>
                <Link to="/workshops" className={styles.primary}>See the workshops</Link>
                <Link to="/training" className={styles.secondary}>Browse the courses</Link>
              </div>
            </div>
          </div>
        </section>

        {begun && (
          <p className={`container ${styles.reset}`}>
            Your progress is saved in this browser. <button type="button" onClick={reset}>Clear my progress</button>
          </p>
        )}
      </div>
    </PageWrapper>
  )
}

function Step({ step, record, current }) {
  const done = isDone(record, step)
  const here = step === current
  const seen = record.chapters[step.id] ?? []
  const state = done ? 'done' : here ? 'current' : 'todo'
  const verb = done ? 'Open again' : here && seen.length ? 'Continue' : 'Start'
  return (
    <li id={`step-${step.id}`} className={styles.step} data-state={state}>
      {/* the flight path to the next step; it turns solid once this step is done */}
      <svg className={styles.path} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 C0 58 100 42 100 100" vectorEffect="non-scaling-stroke" /></svg>
      <Link to={resumePath(record, step)} className={styles.pic} tabIndex={-1} aria-hidden="true">
        <img {...small(ART(step.art), 436)} alt="" loading="lazy" decoding="async" />
      </Link>
      <div className={styles.text}>
        <h3 className={styles.name}>
          <span className={styles.num}>{done ? <Check size={18} aria-label="Done" /> : step.number}</span>
          <Link to={resumePath(record, step)}>{step.label}</Link>
        </h3>
        <p className={styles.what}>{step.text}</p>
        {step.inside && <ul className={styles.inside}>{step.inside.map((line) => <li key={line}>{line}</li>)}</ul>}
        {step.chapters && (
          <details className={styles.chapters} open={here || undefined}>
            <summary>{seen.length && !done ? `${seen.length} of ${step.chapters.length} chapters done` : `${step.chapters.length} chapters`} <ChevronDown size={16} aria-hidden="true" /></summary>
            <ol>
              {step.chapters.map((c) => (
                <li key={c.id}>
                  <Link to={`${step.path}#${c.id}`} data-done={seen.includes(c.id) || undefined}>
                    {seen.includes(c.id) && <Check size={14} aria-label="Done" />}{c.title}
                  </Link>
                </li>
              ))}
            </ol>
          </details>
        )}
        <Link to={resumePath(record, step)} className={here ? styles.primary : styles.secondary} aria-label={`${verb} step ${step.number}: ${step.label}`}>{verb}</Link>
      </div>
    </li>
  )
}
