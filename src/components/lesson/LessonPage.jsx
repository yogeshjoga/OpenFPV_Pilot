// A lesson as one ordinary page: every chapter one below the other, and a menu at the side that shows where you are.
//
// The chapters mark their own parts: the heading is data-chapter-head, and every child of the data-topics box is a topic (see Topics.jsx),
// named by its first heading. A child that holds data-lesson names gives one topic for each of them.
// Chapters with the same `track` stand under one heading in the menu.
// The lesson knows its place on the Academy path (config/academy.js), and a chapter is ticked once its end has been on the screen.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Check, ChevronLeft, List, X } from 'lucide-react'
import { NextStep } from '@components/academy/StepBar'
import { ACADEMY_PATH, ART, STEPS, stepByPath } from '@config/academy'
import { useAcademyStore } from '@store/useAcademyStore'
import { stepLine } from './onShow.js'
import { topicId } from './slug.js'
import { small } from '@lib/img'
import styles from './LessonPage.module.css'

const NONE = []
const READ_MS = 900 // the end of a chapter has to stay on the screen this long, so jumping past it does not count

const nameOf = (el) => el.dataset.lesson || el.querySelector('h2, h3, figcaption[data-formula]')?.textContent.trim()

function readTopics(chapterId) {
  const boxes = document.getElementById(chapterId)?.querySelectorAll('[data-topics] > *') ?? []
  return [...boxes]
    .flatMap((el) => {
      const named = [...el.querySelectorAll('[data-lesson]')]
      return named.length ? named : [el]
    })
    .map((el) => {
      const title = nameOf(el)
      if (!title) return null
      if (!el.id) el.id = topicId(chapterId, title)
      el.setAttribute('data-topic', '')
      return { id: el.id, title }
    })
    .filter(Boolean)
}

// `intro` stands above the first chapter
export default function LessonPage({ course, chapters, intro, note }) {
  const { pathname } = useLocation()
  const step = stepByPath(pathname)
  const [topics, setTopics] = useState({})
  const [at, setAt] = useState({ chapter: chapters[0].id, topic: '' })
  const [menu, setMenu] = useState(false) // the menu on a narrow screen
  const [part, setPart] = useState(0) // how much of the lesson has been scrolled, 0 to 1
  const body = useRef(null)
  const side = useRef(null)

  const seen = useAcademyStore((s) => s.record.chapters[step?.id]) ?? NONE
  const visit = useAcademyStore((s) => s.visit)
  const finishChapter = useAcademyStore((s) => s.finishChapter)
  useEffect(() => { if (step) visit(step.id) }, [step, visit])

  useLayoutEffect(() => {
    const read = () => setTopics(Object.fromEntries(chapters.map((c) => [c.id, readTopics(c.id)])))
    queueMicrotask(read)
    const changed = new MutationObserver(read)
    body.current.querySelectorAll('[data-topics]').forEach((box) => changed.observe(box, { childList: true }))
    return () => changed.disconnect()
  }, [chapters])

  // where the reader is: the last heading above a line a third of the way down the screen
  useEffect(() => {
    let frame = 0
    let timer = 0
    let waiting = ''
    const look = () => {
      frame = 0
      const line = window.innerHeight * 0.35
      const above = (id) => {
        const el = document.getElementById(id)
        return Boolean(el) && el.getBoundingClientRect().top < (el.hasAttribute('data-step') ? stepLine() : line)
      }
      const chapter = [...chapters].reverse().find((c) => above(c.id)) ?? chapters[0]
      const topic = [...(topics[chapter.id] ?? [])].reverse().find((t) => above(t.id))?.id ?? ''
      setAt((now) => (now.chapter === chapter.id && now.topic === topic ? now : { chapter: chapter.id, topic }))
      const box = body.current.getBoundingClientRect()
      setPart(Math.round(Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - window.innerHeight))) * 100) / 100)

      const end = document.getElementById(chapter.id)?.getBoundingClientRect().bottom ?? Infinity
      const reading = end > 0 && end < window.innerHeight + 40 ? chapter.id : ''
      if (reading !== waiting) {
        clearTimeout(timer)
        waiting = reading
        if (reading && step) timer = setTimeout(() => finishChapter(step.id, reading), READ_MS)
      }
    }
    const later = () => { frame ||= requestAnimationFrame(look) }
    later()
    window.addEventListener('scroll', later, { passive: true })
    window.addEventListener('resize', later)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      window.removeEventListener('scroll', later)
      window.removeEventListener('resize', later)
    }
  }, [chapters, topics, step, finishChapter])

  // keep the place in the menu in sight, without moving the page
  useEffect(() => {
    const box = side.current
    const here = box?.querySelector('[data-here]')
    if (!here) return
    const top = here.getBoundingClientRect().top - box.getBoundingClientRect().top
    if (top < 60 || top > box.clientHeight - 90) box.scrollBy({ top: top - box.clientHeight / 2, behavior: 'smooth' })
  }, [at, menu])

  useEffect(() => {
    if (!menu) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setMenu(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menu])

  const index = chapters.findIndex((c) => c.id === at.chapter)
  const topicName = (topics[at.chapter] ?? []).find((t) => t.id === at.topic)?.title
  const art = (id) => step?.chapters?.find((c) => c.id === id)?.art

  return (
    <div className={styles.page} data-lesson-page>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <div>
            <Link to={ACADEMY_PATH} className={styles.back}><ChevronLeft size={18} aria-hidden="true" /> Roadmap</Link>
            <h1>{course}</h1>
            {step && <p className={styles.about}>{step.text}</p>}
            {step && <p className={styles.where}>Step {step.number} of {STEPS.length}, {chapters.length} chapters</p>}
          </div>
          {step && <img {...small(ART(step.art), 384)} alt="" />}
        </div>
      </header>

      {/* a narrow screen: the menu folds into this strip */}
      <div className={styles.strip}>
        <button type="button" onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-controls="lesson-menu">
          {menu ? <X size={18} aria-hidden="true" /> : <List size={18} aria-hidden="true" />} Topics
        </button>
        <p>{topicName ?? chapters[index].title}</p>
        <span className={styles.progress} style={{ '--part': part }} aria-hidden="true" />
      </div>

      <div className={styles.columns}>
        <nav id="lesson-menu" ref={side} className={styles.side} data-open={menu || undefined} aria-label="Topics in this lesson">
          <ol>
            {chapters.map((c, i) => (
              <li key={c.id}>
                {c.track && c.track !== chapters[i - 1]?.track && <p className={styles.track}>{c.track}</p>}
                <Link to={`#${c.id}`} className={styles.chapter} aria-current={i === index ? 'true' : undefined} data-here={(i === index && !at.topic) || undefined} onClick={() => setMenu(false)}>
                  <span className={styles.num}>{seen.includes(c.id) ? <Check size={14} aria-label="Read" /> : i + 1}</span>
                  {c.title}
                </Link>
                {i === index && (topics[c.id]?.length ?? 0) > 0 && (
                  <ol className={styles.topics}>
                    {topics[c.id].map((t) => (
                      <li key={t.id}><Link to={`#${t.id}`} aria-current={t.id === at.topic ? 'location' : undefined} data-here={t.id === at.topic || undefined} onClick={() => setMenu(false)}>{t.title}</Link></li>
                    ))}
                  </ol>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <div className={styles.body} ref={body}>
          {intro}
          {chapters.map((c, i) => (
            <div key={c.id} className={styles.part}>
              {i > 0 && art(c.id) && <img className={styles.art} {...small(ART(art(c.id)), 384)} alt="" loading="lazy" />}
              <c.Body />
            </div>
          ))}
          {note && <p className={styles.note}>{note}</p>}
        </div>
      </div>
      {step && <NextStep id={step.id} finish={false} />}
    </div>
  )
}
