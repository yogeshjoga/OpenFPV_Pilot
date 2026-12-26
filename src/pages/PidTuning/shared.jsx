import { motion, useReducedMotion } from 'framer-motion'
import Topics from '@components/lesson/Topics.jsx'
import { offTarget } from './diagnose.js'
import styles from './PidTuning.module.css'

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
export function Block({ title, intro, children }) {
  return (
    <div className={styles.block}>
      <h3 className={styles.blockTitle}>{title}</h3>
      {intro && <p className={styles.blockIntro}>{intro}</p>}
      {children}
    </div>
  )
}

// a table of words. On a phone every row becomes a small card, with the name of the column before each part.
export function WordTable({ head, rows }) {
  return (
    <div className={styles.words}>
      <table>
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map(([name, ...rest]) => (
            <tr key={name}><th scope="row">{name}</th>{rest.map((text, i) => <td key={head[i + 1]} data-label={head[i + 1]}>{text}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const num = (v, d = 0) => (v == null || !Number.isFinite(v) ? '–' : v.toFixed(d))

// the numbers that describe how a response went, one row per run
export function MetricTable({ rows }) {
  const kind = rows[0]?.result.metrics?.kind
  const head = kind === 'step'
    ? ['', 'Rise time', 'Overshoot', 'Settles in', 'Ends at']
    : kind === 'push'
      ? ['', 'Biggest tilt', 'Offset at the end', 'Back on target in']
      : ['', 'Biggest tilt', 'Back on target in', 'Average wobble']
  return (
    <div className={styles.tableWrap}>
      <table className={styles.metricTable}>
        <thead>
          <tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map(({ label, color, result }) => {
            const m = result.metrics
            if (!m) return null
            const cells = kind === 'step'
              ? [m.riseMs == null ? '–' : `${num(m.riseMs)} ms`, `${num(m.overshootPct)}%`, m.settled ? `${num(m.settleMs)} ms` : 'does not settle', offTarget(m.steadyErrorPct)]
              : kind === 'push'
                ? [`${num(m.peakDeg, 1)}°`, `${num(m.offsetDeg, 1)}°`, m.recovered ? `${num(m.recoverMs)} ms` : 'not yet']
                : [`${num(m.peakDeg, 1)}°`, m.recovered ? `${num(m.recoverMs)} ms` : 'does not recover', `${num(m.rmsDeg, 1)}°`]
            return (
              <tr key={label}>
                <th scope="row"><span className={styles.swatch} style={{ background: color }} />{label}</th>
                {cells.map((c, i) => <td key={i}>{c}</td>)}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
