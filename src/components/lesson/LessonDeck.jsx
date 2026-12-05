// A lesson shown like a presentation: one topic to a slide, with its picture, controls and text together, and Previous / Next to move on.
//
// The chapters are the same components a long page would use. Their section heading is marked data-slide-head and the box holding their
// topics is marked data-slides: the heading is the chapter's title slide and every direct child of the box is one slide. Only the chapter
// that is open is drawn, and the slides that are not on show are hidden, so a lab keeps its slider settings while you move around.
// Each slide is sized to the screen (see useFitSlide), and the page has its own bar in place of the site's navigation.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ChevronLeft, GraduationCap, List, Maximize2, Minimize2, Moon, Sun, X } from 'lucide-react'
import useUIStore from '@store/useUIStore'
import { NAV_LINKS } from '@config/constants'
import { FoldExplanations, InDeck } from './foldContext.js'
import { useFitSlide } from './useFitSlide.js'
import styles from './LessonDeck.module.css'

const titleOf = (el, i) => {
  if (el.hasAttribute('data-slide-head')) return 'Introduction'
  if (el.dataset.lesson) return el.dataset.lesson
  // a topic that opens with its own heading is named by it
  if (el.firstElementChild?.matches('h2, h3')) return el.firstElementChild.textContent.trim()
  const heads = [...el.querySelectorAll('h2, h3, figcaption[data-formula]')]
    .filter((h) => !h.closest('[data-part="lab"]') || h.dataset.part === 'lab-title')
    .map((h) => h.textContent.trim())
    .filter(Boolean)
  if (!heads.length) return `Topic ${i}`
  return heads.length > 2 ? `${heads[0]} and more` : heads.join(' · ')
}

const NO_SLIDES = []
// the lessons of the Academy, for moving from one to the next without the site's navigation
const ACADEMY = NAV_LINKS.find((l) => l.label === 'Academy')?.subLinks ?? []
const LESSONS = ACADEMY.filter((l) => l.group === 'Learn')
const PRACTICE = ACADEMY.filter((l) => l.group === 'Practise')

const typing = (target) => target instanceof Element && Boolean(target.closest('input, select, textarea, [contenteditable="true"], [role="slider"], [role="tablist"], [role="radiogroup"]'))

export default function LessonDeck({ course, chapters, note }) {
  const { hash, pathname } = useLocation()
  const navigate = useNavigate()
  const wanted = chapters.findIndex((c) => `#${c.id}` === hash)
  // an address that names no chapter (a link to a place inside one) leaves the open chapter alone
  const [kept, setKept] = useState(0)
  const chapterIndex = wanted >= 0 ? wanted : kept
  if (wanted >= 0 && wanted !== kept) setKept(wanted)
  const chapter = chapters[chapterIndex]

  const [at, setAt] = useState({ id: chapter.id, slide: 0 })
  const [slides, setSlides] = useState({ id: '', list: [] })
  const list = slides.id === chapter.id ? slides.list : NO_SLIDES
  const asked = at.id === chapter.id ? at.slide : 0
  const slide = list.length ? (asked < 0 ? list.length - 1 : Math.min(asked, list.length - 1)) : 0 // -1 means the last slide

  const root = useRef(null)
  const stage = useRef(null)
  const frame = useRef(null)
  const box = useRef(null)
  const { theme, toggleTheme } = useUIStore()
  const [menu, setMenu] = useState(false) // the slide list on a narrow screen
  const [native, setNative] = useState(false)
  const [pseudo, setPseudo] = useState(false) // a full screen made of the page itself, where the browser has none
  const full = native || pseudo

  // read the slides from the chapter as soon as it is drawn (before the screen is painted), and again if a topic appears or goes
  useLayoutEffect(() => {
    let live = true
    const read = () => {
      if (!live) return
      const marks = [...(stage.current?.querySelectorAll('[data-slide-head], [data-slides] > *') ?? [])]
      setSlides({ id: chapter.id, list: marks.map((el, i) => ({ el, title: titleOf(el, i) })) })
    }
    queueMicrotask(read)
    const observer = new MutationObserver(read)
    stage.current?.querySelectorAll('[data-slides]').forEach((box) => observer.observe(box, { childList: true }))
    return () => { live = false; observer.disconnect() }
  }, [chapter.id])

  useLayoutEffect(() => {
    list.forEach((s, i) => s.el.toggleAttribute('data-off', i !== slide))
  }, [list, slide])

  // a roadmap is kept whole: its slide scrolls instead of being shrunk (marked data-scroll)
  const scrolls = Boolean(list[slide]?.el.hasAttribute('data-scroll'))
  useFitSlide(stage, frame, box, `${chapter.id} ${slide} ${list.length} ${full}`, scrolls)

  const outline = useRef(null)
  useEffect(() => {
    if (stage.current) stage.current.scrollTop = 0
    // keep the place in the slide list in sight
    outline.current?.querySelector('[aria-current="step"]')?.scrollIntoView({ block: 'nearest' })
  }, [chapter.id, slide, list])

  const show = useCallback((index, to = 0) => {
    const target = chapters[index]
    if (!target) return
    setMenu(false)
    setAt({ id: target.id, slide: to })
    if (target.id !== chapter.id) {
      setKept(index)
      navigate({ hash: target.id })
    }
  }, [chapters, chapter.id, navigate])

  const lastSlide = list.length - 1
  const ready = list.length > 0 // while a chapter is still being drawn, moving on would skip it
  const lessonIndex = LESSONS.findIndex((l) => l.path === pathname)
  const nextLesson = LESSONS[lessonIndex + 1]
  const previousLesson = lessonIndex > 0 ? LESSONS[lessonIndex - 1] : null
  const atEnd = list.length > 0 && slide === lastSlide && chapterIndex === chapters.length - 1
  const atStart = slide === 0 && chapterIndex === 0
  const hasNext = slide < lastSlide || chapterIndex < chapters.length - 1
  const hasPrevious = slide > 0 || chapterIndex > 0
  const next = useCallback(() => {
    if (!ready) return
    if (slide < lastSlide) setAt({ id: chapter.id, slide: slide + 1 })
    else show(chapterIndex + 1, 0)
  }, [ready, slide, lastSlide, chapter.id, chapterIndex, show])
  const previous = useCallback(() => {
    if (!ready) return
    if (slide > 0) setAt({ id: chapter.id, slide: slide - 1 })
    else show(chapterIndex - 1, -1)
  }, [ready, slide, chapter.id, chapterIndex, show])

  // arrow keys and presentation clickers
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { setPseudo(false); setMenu(false); return }
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || typing(e.target)) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); next() }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); previous() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, previous])

  useEffect(() => {
    const sync = () => setNative(document.fullscreenElement === root.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  const toggleFull = async () => {
    if (document.fullscreenElement) { await document.exitFullscreen(); return }
    if (pseudo) { setPseudo(false); return }
    try {
      await root.current.requestFullscreen()
    } catch {
      setPseudo(true)
    }
  }

  const onTitle = slide === 0 && list[0]?.el.hasAttribute('data-slide-head')
  const done = chapterIndex + (list.length ? (slide + 1) / list.length : 0)

  return (
    <div ref={root} className={styles.deck} data-deck data-pseudo={pseudo || undefined} data-full={full || undefined}>
      {/* the Academy: every lesson, in order, and the way back to the website */}
      <nav className={styles.academy} aria-label="Academy lessons">
        <Link to="/" className={styles.exit}><ChevronLeft size={16} aria-hidden="true" /><span>Website</span></Link>
        <span className={styles.academyName}><GraduationCap size={16} aria-hidden="true" /> Academy</span>
        <ol className={styles.lessons}>
          {LESSONS.map((l, i) => (
            <li key={l.path}>
              <Link to={l.path} aria-current={l.path === pathname ? 'page' : undefined}><span>{i + 1}</span>{l.label}</Link>
            </li>
          ))}
        </ol>
        {PRACTICE.length > 0 && (
          <div className={styles.practice}>
            <span>Practise</span>
            {PRACTICE.map((l) => <Link key={l.path} to={l.path}>{l.label}</Link>)}
          </div>
        )}
      </nav>
      <header className={styles.top}>
        <button type="button" className={styles.listButton} onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-label="Chapters and slides">
          {menu ? <X size={18} aria-hidden="true" /> : <List size={18} aria-hidden="true" />}
        </button>
        <div className={styles.names}>
          <h1 className={styles.course}>{course}</h1>
          <p className={styles.where}>{lessonIndex >= 0 && `Lesson ${lessonIndex + 1} of ${LESSONS.length} · `}Chapter {chapterIndex + 1} of {chapters.length}: {chapter.title}</p>
        </div>
        <button type="button" className={styles.themeButton} onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
          {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
        </button>
        <button type="button" className={styles.fullButton} onClick={toggleFull} aria-pressed={full} title={full ? 'Leave full screen (Esc)' : 'Present in full screen'}>
          {full ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
          <span>{full ? 'Exit full screen' : 'Full screen'}</span>
        </button>
      </header>
      <div className={styles.track} role="progressbar" aria-label="Course progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((done / chapters.length) * 100)}>
        <span style={{ width: `${(done / chapters.length) * 100}%` }} />
      </div>

      <div className={styles.body}>
        <nav ref={outline} className={styles.outline} data-open={menu || undefined} aria-label="Chapters and slides">
          <ol>
            {chapters.map((c, i) => (
              <li key={c.id}>
                <button type="button" className={styles.chapterButton} aria-current={i === chapterIndex ? 'true' : undefined} onClick={() => show(i, 0)}>
                  <span className={styles.num}>{i + 1}</span>
                  <span>{c.title}</span>
                </button>
                {i === chapterIndex && (
                  <ol className={styles.slideList}>
                    {list.map((s, n) => (
                      <li key={n}>
                        <button type="button" aria-current={n === slide ? 'step' : undefined} onClick={() => { setMenu(false); setAt({ id: chapter.id, slide: n }) }}>{s.title}</button>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            ))}
          </ol>
          {/* on a narrow screen the Academy bar is hidden, so the lessons are listed here */}
          <div className={styles.more}>
            <p>All lessons</p>
            {LESSONS.map((l, i) => <Link key={l.path} to={l.path} aria-current={l.path === pathname ? 'page' : undefined}>{i + 1}. {l.label}</Link>)}
            {PRACTICE.map((l) => <Link key={l.path} to={l.path}>{l.label}</Link>)}
            <Link to="/">Back to the website</Link>
          </div>
        </nav>

        <div className={styles.stage} ref={stage} data-scrolls={scrolls || undefined} data-title-slide={onTitle || undefined} data-ready={list.length > 0 || undefined}>
          <div className={styles.sheet}>
            <div className={styles.frame} ref={frame}>
              <div className={styles.fit} ref={box}>
                <InDeck.Provider value>
                  <FoldExplanations.Provider value>
                    <chapter.Body key={chapter.id} />
                  </FoldExplanations.Provider>
                </InDeck.Provider>
                {onTitle && list.length > 1 && (
                  <div className={styles.agenda} data-long={list.length > 7 || undefined}>
                    <p>In this chapter</p>
                    <ol>
                      {list.slice(1).map((s, n) => (
                        <li key={n}>
                          <button type="button" onClick={() => setAt({ id: chapter.id, slide: n + 1 })}><span>{n + 1}</span>{s.title}</button>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                {onTitle && note && <p className={styles.note}>{note}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className={styles.controls}>
        {atStart && previousLesson ? (
          <Link to={previousLesson.path} className={styles.back}>
            <ArrowLeft size={18} aria-hidden="true" /> <span>{previousLesson.label}</span>
          </Link>
        ) : (
          <button type="button" className={styles.back} onClick={previous} disabled={!hasPrevious}>
            <ArrowLeft size={18} aria-hidden="true" /> <span>Previous</span>
          </button>
        )}
        <p className={styles.count} aria-live="polite">
          <b>Slide {slide + 1} of {Math.max(list.length, 1)}</b>
          <span>{list[slide]?.title}</span>
        </p>
        {/* the end of a lesson leads on to the next one */}
        {atEnd ? (
          <Link to={nextLesson ? nextLesson.path : '/'} className={styles.forward}>
            <span>{nextLesson ? `Next lesson: ${nextLesson.label}` : 'Finish'}</span> <ArrowRight size={18} aria-hidden="true" />
          </Link>
        ) : (
          <button type="button" className={styles.forward} onClick={next} disabled={!hasNext}>
            <span>{slide < lastSlide ? 'Next' : 'Next chapter'}</span> <ArrowRight size={18} aria-hidden="true" />
          </button>
        )}
      </footer>
    </div>
  )
}
