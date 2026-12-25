import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ExternalLink } from 'lucide-react'
import { AREAS, FIELDS, NEWS, PATH } from '@data/careers'
import { PHOTOS } from '@data/photos'
import { Credit } from '@components/lesson/Photo'
import styles from './Careers.module.css'

const picture = (name) => `/academy/${name}.webp`
const day = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

// Why drones: the visitor picks their subject and sees what is inside a drone for them, the work it leads to, and where to start.
export function Fields() {
  const [id, setId] = useState(FIELDS[0].id)
  const f = FIELDS.find((x) => x.id === id)
  return (
    <section id="why-drones" className={`section ${styles.why}`} aria-labelledby="why-title">
      <div className="container">
        <h2 id="why-title" className={styles.title}>What can drones do for you?</h2>
        <p className={styles.lead}>A drone has electronics, software, mechanics and flying in one small machine. So it is useful to you whatever you study. Choose your field.</p>
        <div className={styles.split}>
          <div className={styles.list} role="group" aria-label="Your field">
            {FIELDS.map((x) => <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)}>{x.name}</button>)}
          </div>
          <article className={styles.field} aria-live="polite">
            <div className={styles.picture}><img key={f.picture} src={picture(f.picture)} alt={f.alt} decoding="async" /></div>
            <div className={styles.words}>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
              <div className={styles.columns}>
                <div><h4>What you learn from the drone</h4><ul>{f.inside.map((x) => <li key={x}>{x}</li>)}</ul></div>
                <div><h4>Work it can lead to</h4><ul>{f.work.map((x) => <li key={x}>{x}</li>)}</ul></div>
              </div>
              <a className={styles.start} href="#workshop-brochures">Good place to start: {f.start} <ArrowRight size={16} aria-hidden="true" /></a>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}

export function News() {
  const [area, setArea] = useState('all')
  const items = NEWS.filter((n) => area === 'all' || n.area === area)
  return (
    <section id="news" className={`section ${styles.news}`} aria-labelledby="news-title">
      <div className="container">
        <h2 id="news-title" className={styles.title}>It is already happening in India</h2>
        <p className={styles.lead}>Andhra Pradesh and other states are investing in drones, AI and quantum computing. Read the reports yourself: each one opens at the newspaper or news site.</p>
        <div className={styles.filter} role="group" aria-label="Choose the news">
          {AREAS.map(([id, name]) => <button key={id} type="button" aria-pressed={id === area} onClick={() => setArea(id)}>{name}</button>)}
        </div>
        <ul className={styles.cuttings}>
          {items.map((n) => (
            <li key={n.url}>
              <figure className={styles.thumb}>
                <a href={n.url} target="_blank" rel="noopener noreferrer" tabIndex={-1}>
                  <img src={PHOTOS[n.pic].src} width={PHOTOS[n.pic].w} height={PHOTOS[n.pic].h} alt={n.alt} data-at={n.at} data-model={PHOTOS[n.pic].model} loading="lazy" decoding="async" />
                </a>
                <figcaption><Credit id={n.pic} /></figcaption>
              </figure>
              <p className={styles.paper}><b>{n.paper}</b><time dateTime={n.date}>{day(n.date)}</time></p>
              <h3>{n.title}</h3>
              <p>{n.text}</p>
              <a className={styles.report} href={n.url} target="_blank" rel="noopener noreferrer" aria-label={`Read the report in ${n.paper}: ${n.title}`}>Read the report <ExternalLink size={15} aria-hidden="true" /></a>
            </li>
          ))}
        </ul>
        <p className={styles.note}>These are short summaries in our own words. The photos show the person, place or subject and are not from the reports. Investment and job numbers are goals and estimates from the reports, not promises. The people and organisations named here have no connection with EGIRE Robotics.</p>
      </div>
    </section>
  )
}

export function Path() {
  return (
    <section id="path" className={`section ${styles.path}`} aria-labelledby="path-title">
      <div className="container">
        <h2 id="path-title" className={styles.title}>From your first day to your first job application</h2>
        <p className={styles.lead}>You always know what comes next. Each grade takes you further along the same road.</p>
        <ol className={styles.steps}>
          {PATH.map((p) => (
            <li key={p.id}>
              <img src={picture(p.picture)} alt="" loading="lazy" decoding="async" />
              <div><h3>{p.title}</h3><p>{p.text}</p><b>{p.where}</b></div>
            </li>
          ))}
        </ol>
        <div className={styles.support}>
          <div>
            <h3>How we help you towards a job</h3>
            <p>We are a training company, so we do not hand out jobs or promise one. We help you become the person a company wants to hire.</p>
          </div>
          <ul>
            <li>Practical work you can show: what you flew, built or programmed</li>
            <li>Help with your CV and with explaining your project in an interview</li>
            <li>Advice on which direction suits your subject, from PCB design to piloting</li>
            <li>A workshop certificate for the grade you completed</li>
          </ul>
          <p className={styles.licence}><b>Good to know:</b> our workshop certificate shows your skill. It is not a drone pilot licence. For most paid flying in India you also need a Remote Pilot Certificate, given through a training centre approved by the DGCA. <Link to="/enquire?from=programs-careers">Ask us which way suits you</Link></p>
        </div>
      </div>
    </section>
  )
}
