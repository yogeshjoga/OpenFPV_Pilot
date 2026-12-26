// The building blocks of a lesson page. Every one gives the student something to do beside the words:
//   Story      one picture that stays in view and changes as the steps beside it scroll past
//   Scene      a question or an idea, the buttons that change it, and its picture
//   Options    the answers of a "guess first" question, or a choice that changes the picture
//   Toggles    things that can each be on or off
//   Missions   goals in a 3D lab; each ticks itself off when it is reached
//   More       the full explanation or the formula, folded until it is asked for
//   Check      a few questions at the end of a chapter, and the things to remember
import { useEffect, useId, useRef, useState } from 'react'
import { Check as Tick, Circle, Lightbulb } from 'lucide-react'
import { Shown } from './Topics.jsx'
import { stepLine } from './onShow.js'
import styles from './Scene.module.css'

export function More({ label = 'Explain it', children }) {
  return (
    <details className={styles.more}>
      <summary><Lightbulb size={18} aria-hidden="true" /> {label}</summary>
      <div>{children}</div>
    </details>
  )
}

// steps: [{ id, name, title, say, body, more, moreLabel }]. `onStep` hears which one is beside the picture.
export function Story({ picture, steps, onStep }) {
  const box = useRef(null)
  const [at, setAt] = useState(0)
  useEffect(() => {
    let frame = 0
    const look = () => {
      frame = 0
      const line = stepLine()
      const tops = [...box.current.querySelectorAll('[data-step]')].map((el) => el.getBoundingClientRect().top)
      setAt(Math.max(0, tops.findLastIndex((top) => top < line)))
    }
    const later = () => { frame ||= requestAnimationFrame(look) }
    later()
    window.addEventListener('scroll', later, { passive: true })
    window.addEventListener('resize', later)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', later); window.removeEventListener('resize', later) }
  }, [])
  useEffect(() => { onStep?.(at) }, [at, onStep])
  return (
    <div className={styles.story} ref={box}>
      <div className={styles.steps}>
        {steps.map((s, i) => (
          <article key={s.id} data-step data-lesson={s.name} data-now={i === at || undefined}>
            <h3>{s.title}</h3>
            {s.say && <p className={styles.say} aria-live="polite">{s.say}</p>}
            {s.body}
            {s.more && <More label={s.moreLabel}>{s.more}</More>}
          </article>
        ))}
      </div>
      <div className={styles.view}>{picture}</div>
    </div>
  )
}

export function Scene({ name, title, say, picture, children, more, moreLabel }) {
  const id = useId()
  return (
    <article className={styles.scene} data-lesson={name} aria-labelledby={`${id}-t`}>
      <div className={styles.words}>
        <h3 id={`${id}-t`}>{title}</h3>
        {say && <p className={styles.say} aria-live="polite">{say}</p>}
        {children}
        {more && <More label={moreLabel}>{more}</More>}
      </div>
      <Shown className={styles.picture} threshold={0.35} margin="0px">{picture}</Shown>
    </article>
  )
}

export function Options({ label, options, value, onChange, answer }) {
  return (
    <div className={styles.options} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          data-result={answer && value === o.id ? (o.id === answer ? 'right' : 'wrong') : undefined}
          onClick={() => onChange(o.id)}
        >
          {o.label}
          {o.note && <small>{o.note}</small>}
        </button>
      ))}
    </div>
  )
}

export function Toggles({ label, options, value, onToggle }) {
  return (
    <div className={styles.options} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={value.includes(o.id)} onClick={() => onToggle(o.id)}>
          {o.label}
          {o.note && <small>{o.note}</small>}
        </button>
      ))}
    </div>
  )
}

const HOLD = 700 // a goal counts once it has been held this long, so a slider passing over it does not

function Mission({ text, done, after }) {
  const [won, setWon] = useState(false)
  const reached = Boolean(done)
  useEffect(() => {
    if (!reached || won) return undefined
    const timer = setTimeout(() => setWon(true), HOLD)
    return () => clearTimeout(timer)
  }, [reached, won])
  return (
    <li data-won={won || undefined}>
      {won ? <span className={styles.badge}><Tick size={16} aria-label="Done" /></span> : <Circle className={styles.open} size={22} aria-hidden="true" />}
      <div aria-live="polite">
        <p>{text}</p>
        {won && after && <p className={styles.after}>{after}</p>}
      </div>
    </li>
  )
}

// missions: [{ text, done, after }]
export function Missions({ missions }) {
  return (
    <section className={styles.missions} data-part="missions">
      <h4>Your turn</h4>
      <ul>{missions.map((m) => <Mission key={m.text} {...m} />)}</ul>
    </section>
  )
}

function Question({ ask, options, right, why, hint, number }) {
  const [picked, setPicked] = useState(null)
  return (
    <li className={styles.question}>
      <h4>{number}. {ask}</h4>
      <div className={styles.answers}>
        {options.map((o, i) => (
          <button key={o} type="button" onClick={() => setPicked(i)} data-result={picked === i ? (i === right ? 'right' : 'wrong') : undefined}>{o}</button>
        ))}
      </div>
      <p aria-live="polite">
        {picked !== null && (picked === right ? <><b>Yes.</b> {why}</> : <><b>Not this one.</b> {hint}</>)}
      </p>
    </li>
  )
}

// questions: [{ ask, options: [text], right: index, why, hint }]
export function Check({ questions, remember, title = 'Quick check', rememberTitle = 'Remember' }) {
  return (
    <section className={styles.check} data-lesson={title}>
      <div>
        <h3>{title}</h3>
        <ol className={styles.questions}>{questions.map((q, i) => <Question key={q.ask} number={i + 1} {...q} />)}</ol>
      </div>
      <div className={styles.remember}>
        <h3>{rememberTitle}</h3>
        <ul>{remember.map((r) => <li key={r}>{r}</li>)}</ul>
      </div>
    </section>
  )
}
