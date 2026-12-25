import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Topics from '@components/lesson/Topics.jsx'
import { useOnShow } from '@components/lesson/onShow.js'
import styles from './FpvPiloting.module.css'

export function Section({ id, kicker, title, intro, children }) {
  const calm = useReducedMotion()
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <div className="container">
        <motion.header
          className={styles.sectionHead}
          data-chapter-head
          initial={calm ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
        >
          <p className={styles.kicker}>{kicker}</p>
          <h2 id={`${id}-title`} className={styles.sectionTitle}>{title}</h2>
          {intro && <p className={styles.sectionIntro}>{intro}</p>}
        </motion.header>
        <Topics>{children}</Topics>
      </div>
    </section>
  )
}

// a heading inside a section
// quiet: the heading and introduction are only for screen readers, because the page tab already says it and the lab needs the room
export function Block({ title, intro, quiet = false, children }) {
  return (
    <div className={`${styles.block} ${quiet ? styles.quiet : ''}`}>
      <h3 className={styles.blockTitle}>{title}</h3>
      {intro && <p className={styles.blockIntro}>{intro}</p>}
      {children}
    </div>
  )
}

// Calls `callback(dt)` every animation frame while `running` and its topic is on the screen, with dt in seconds (never more than 50 ms, so a hidden tab does not jump).
export function useFrame(callback, wanted = true) {
  const running = useOnShow() && wanted
  const saved = useRef(callback)
  saved.current = callback
  useEffect(() => {
    if (!running) return undefined
    let frame = 0
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      saved.current(dt)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running])
}
