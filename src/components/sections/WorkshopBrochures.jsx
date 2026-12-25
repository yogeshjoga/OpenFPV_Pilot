import { Download, ExternalLink } from 'lucide-react'
import { GRADE_BROCHURES } from '@data/brochures'
import styles from './WorkshopBrochures.module.css'

export function BrochureButtons({ brochure: b, className = '' }) {
  return (
    <div className={`${styles.actions} ${className}`}>
      <a className={styles.primary} href={b.file} download={b.fileName}><Download size={18} aria-hidden="true" /> Download {b.grade} brochure (PDF, {b.size})</a>
      <a className={styles.secondary} href={b.file} target="_blank" rel="noopener noreferrer" aria-label={`Read the ${b.grade} brochure online`}><ExternalLink size={16} aria-hidden="true" /> Read online</a>
    </div>
  )
}

// The three college workshops side by side, each with its brochure.
export default function WorkshopBrochures({ id = 'workshop-brochures' }) {
  return (
    <section id={id} className={`section ${styles.section}`} aria-labelledby={`${id}-title`}>
      <div className="container">
        <h2 id={`${id}-title`} className={styles.title}>The three college workshops</h2>
        <p className={styles.sub}>Each brochure has the plan for the days, what students can do at the end, what we bring, what the college arranges, and the fee. Read it on your phone, print it, or share it with your parents and your college.</p>
        <div className={styles.grid}>
          {GRADE_BROCHURES.map((b) => (
            <article key={b.id} className={styles.card}>
              <header>
                <a href={b.file} target="_blank" rel="noopener noreferrer" aria-label={`Open the ${b.grade} brochure`}><img src={b.cover} alt={`Cover of the ${b.grade} ${b.name} brochure`} width="640" height="905" loading="lazy" decoding="async" /></a>
                <div>
                  <p className={styles.grade}>{b.grade}</p>
                  <h3>{b.name}</h3>
                  <p className={styles.time}>{b.time}</p>
                  <p className={styles.start}>{b.start}</p>
                </div>
              </header>
              <p className={styles.summary}>{b.summary}</p>
              <div className={styles.can}>
                <h4>At the end, you can</h4>
                <ul>{b.can.map((c) => <li key={c}>{c}</li>)}</ul>
              </div>
              <p className={styles.suits}><b>Good for:</b> {b.suits}</p>
              <BrochureButtons brochure={b} />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
