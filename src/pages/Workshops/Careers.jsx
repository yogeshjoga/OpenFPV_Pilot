import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ExternalLink, Pause, Play } from 'lucide-react'
import { AREAS, COMING, FIELDS, FORECASTS, GOALS, GROUPS, NEWS, PATH, RUSH, SHOWN_JOBS } from '@data/careers'
import { PHOTOS } from '@data/photos'
import { Credit } from '@components/lesson/Photo'
import { small } from '@lib/img'
import styles from './Careers.module.css'

const picture = (name) => `/academy/${name}.webp`
const day = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

const an = (job) => (/^([aeiou]|FPV)/i.test(job) ? 'an' : 'a')
const inSentence = (job) => job.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase()) // "Become a robotics engineer", but still "a PCB design engineer"
const jobCount = FIELDS.reduce((n, f) => n + f.jobs.length, 0)

// The big opening: real jobs take turns, each with its picture. It stands still for anyone who asked for less motion, on Pause, and out of sight.
function Opening({ onPick }) {
  const [at, setAt] = useState(0)
  const [moving, setMoving] = useState(() => !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const [seen, setSeen] = useState(false)
  const band = useRef(null)
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setSeen(e.isIntersecting))
    observer.observe(band.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!moving || !seen) return undefined
    const timer = setInterval(() => setAt((n) => (n + 1) % SHOWN_JOBS.length), 2600)
    return () => clearInterval(timer)
  }, [moving, seen])
  const [job, field] = SHOWN_JOBS[at]
  return (
    <div className={styles.opening} ref={band}>
      <div className={`container ${styles.openingIn}`}>
        <div>
          <h2 id="why-title">Your career opportunities</h2>
          <p className={styles.become}>Become {an(job)} <b key={job}>{inSentence(job)}</b></p>
          <p className={styles.count}><b>{FIELDS.length}</b> fields and <b>{jobCount}</b> kinds of work, all starting from one small machine.</p>
          <div className={styles.openingAct}>
            <button type="button" className={styles.show} onClick={() => onPick(field)}>Show me this job <ArrowRight size={18} aria-hidden="true" /></button>
            <button type="button" className={styles.hold} onClick={() => setMoving((m) => !m)} aria-label={moving ? 'Pause the changing jobs' : 'Play the changing jobs'}>{moving ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}</button>
          </div>
        </div>
        <div className={styles.disc} aria-hidden="true">
          {SHOWN_JOBS.map(([name, id]) => <img key={name} {...small(picture(FIELDS.find((f) => f.id === id).picture), 700)} alt="" data-on={name === job ? true : undefined} loading="lazy" decoding="async" />)}
        </div>
      </div>
    </div>
  )
}

// Career opportunities: the visitor picks a field and sees the jobs in it, what people do all day, what to make first, who hires and where to start.
export function Fields() {
  const [id, setId] = useState(FIELDS[0].id)
  const f = FIELDS.find((x) => x.id === id)
  const panel = useRef(null)
  const open = (field) => {
    setId(field)
    panel.current.scrollIntoView({ block: 'start', behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  return (
    <section id="why-drones" className={`section ${styles.why}`} aria-labelledby="why-title">
      <Opening onPick={open} />
      <div className="container">
        <p className={styles.lead}>A drone has electronics, software, mechanics and flying in one small machine. So it opens doors in engineering, farming, film, health, business and more. Choose your field and see the jobs.</p>
        <div className={styles.split} ref={panel}>
          <label className={styles.choose}>Your field
            <select value={id} onChange={(e) => setId(e.target.value)}>
              {GROUPS.map(([g, name]) => <optgroup key={g} label={name}>{FIELDS.filter((x) => x.group === g).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>)}
            </select>
          </label>
          <div className={styles.lists}>
            {GROUPS.map(([g, name]) => (
              <div key={g} className={styles.list} role="group" aria-labelledby={`fields-${g}`}>
                <h3 id={`fields-${g}`}>{name}</h3>
                {FIELDS.filter((x) => x.group === g).map((x) => <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)}><img {...small(picture(x.picture), 52)} alt="" loading="lazy" decoding="async" />{x.name}</button>)}
              </div>
            ))}
          </div>
          <article className={styles.field} aria-live="polite">
            <div className={styles.picture}><img key={f.picture} {...small(picture(f.picture), 437)} alt={f.alt} decoding="async" /></div>
            <div className={styles.words}>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
              <h4>What you learn from the drone</h4>
              <ul>{f.inside.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
            <div className={styles.jobs}>
              <table>
                <thead><tr><th scope="col">Jobs in this field</th><th scope="col">What you do</th><th scope="col">Make this first, to show you can</th></tr></thead>
                <tbody>
                  {f.jobs.map(([job, does, show]) => (
                    <tr key={job}><th scope="row">{job}</th><td data-label="What you do">{does}</td><td data-label="Make this first">{show}</td></tr>
                  ))}
                </tbody>
              </table>
              <p><b>Who hires:</b> {f.hires}.</p>
              <div className={styles.next}>
                <a className={styles.start} href="#workshop-brochures">Good place to start: {f.start} <ArrowRight size={16} aria-hidden="true" /></a>
                <Link className={styles.start} to="/blog/drone-robotics-careers-india">Read the full career guide <ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
            </div>
          </article>
        </div>
        <p className={styles.honest}>These are kinds of work, not job offers, and nobody can promise you a job. Paid flying in India usually also needs a Remote Pilot Certificate.</p>
      </div>
    </section>
  )
}

// The same door in both pictures, with "You" at the back of a long queue or near the front of a short one.
function Queue({ count, place }) {
  const back = place === 'back'
  const people = Array.from({ length: count }, (_, i) => {
    const row = i % 3
    return back ? [382 - Math.floor(i / 3) * 16.5 - row * 5, 66 + row * 17] : [372 - i * 62, 92]
  })
  const [x, y] = back ? [24, 92] : people[0]
  const others = back ? people : people.slice(1)
  const person = <><circle cy="-15" r="8.5" /><path d="M-12.5 17V9a12.5 11 0 0 1 25 0v8z" /></>
  return (
    <svg className={styles.queue} viewBox="0 0 480 126" aria-hidden="true">
      <path className={styles.ground} d="M4 110.500H476" />
      <path className={styles.door} d="M414 110V30a4 4 0 0 1 4-4h40a4 4 0 0 1 4 4v80z" />
      <path className={styles.leaf} d="M414 110V28l-20 9v82z" />
      {others.map(([px, py], i) => <g key={i} className={styles.other} transform={`translate(${px} ${py})`}>{person}</g>)}
      <g className={styles.you} transform={`translate(${x} ${y})`}>{person}<text y="-34" textAnchor="middle">You</text></g>
    </svg>
  )
}

// The highlight: start before everyone else does. The news below it is the evidence.
export function Early() {
  return (
    <section id="start-early" className={`section ${styles.early}`} aria-labelledby="early-title">
      <div className="container">
        <div className={styles.call}>
          <div>
            <h2 id="early-title">Learn it before the rush</h2>
            <p>Do not wait until drones boom the way AI did. When everyone starts running, it is hard to get in front. Learn now, build something real, and be ready to apply on the day the jobs open.</p>
          </div>
          <div className={styles.act}>
            <a href="#workshop-brochures">Choose your course <ArrowRight size={18} aria-hidden="true" /></a>
            <Link to="/enquire?from=programs-early">Talk to us first</Link>
          </div>
        </div>
        <div className={styles.rush}>
          {RUSH.map((r) => (
            <div key={r.id} className={styles.side} data-side={r.id}>
              <div className={styles.sideTop}>
                <div><p>{r.name}</p><h3>{r.headline}</h3></div>
                <img {...small(picture(r.picture), 203)} alt="" loading="lazy" decoding="async" />
              </div>
              <Queue count={r.queue} place={r.place} />
              <ol>
                {r.steps.map((s) => (
                  <li key={s.when} data-here={s.here}>
                    <b>{s.when}{s.here && <span>You are here</span>}</b><p>{s.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <dl className={styles.goals}>
          {GOALS.map((g) => <div key={g.from}><dt>{g.number}</dt><dd>{g.text}</dd></div>)}
        </dl>
        <p className={styles.small}>These are goals from the news reports below, not promises, and the queues are drawn to show the idea. Nobody can guarantee you a job. What you can do is be ready early.</p>
      </div>
    </section>
  )
}

function Source({ by, url }) {
  return <a href={url} target="_blank" rel="noopener noreferrer">{by} <ExternalLink size={13} aria-hidden="true" /></a>
}

// Centres, factories and users: where the next jobs come from, and what governments and reports expect.
function Coming() {
  return (
    <div className={styles.coming}>
      <h3 className={styles.comingTitle}>Where the next jobs come from</h3>
      <ul className={styles.sources}>
        {COMING.map((c) => (
          <li key={c.id}>
            <img {...small(picture(c.picture), 413)} alt="" loading="lazy" decoding="async" />
            <h4>{c.title}</h4>
            {c.facts.map((x) => <p key={x.text}>{x.text} <Source {...x} /></p>)}
            <p className={styles.workFor}>{c.work}</p>
          </li>
        ))}
      </ul>
      <h3 className={styles.comingTitle}>Jobs they expect, year by year</h3>
      <ol className={styles.years}>
        {FORECASTS.map((x) => (
          <li key={x.who}>
            <span>{x.when}</span>
            <b>{x.jobs} <small>jobs</small></b>
            <p><strong>{x.who}.</strong> {x.what}. <Source {...x} /></p>
          </li>
        ))}
      </ol>
      <p className={styles.note}>These are goals and forecasts, not job offers, and some count the same jobs, so please do not add them up. A course takes months. These plans take years. That is why now is a good time to begin.</p>
    </div>
  )
}

export function News() {
  const [area, setArea] = useState('all')
  const items = NEWS.filter((n) => area === 'all' || n.area === area)
  return (
    <section id="news" className={`section ${styles.news}`} aria-labelledby="news-title">
      <div className="container">
        <h2 id="news-title" className={styles.title}>It is already happening in India</h2>
        <p className={styles.lead}>Governments are opening drone centres, companies are opening factories, and more people use drones each year. New kinds of work are planned for the next few years.</p>
        <Coming />
        <h3 className={styles.comingTitle}>Read the news yourself</h3>
        <p className={styles.lead}>Andhra Pradesh and other states are investing in drones, AI and quantum computing. Each report opens at the newspaper or news site.</p>
        <div className={styles.filter} role="group" aria-label="Choose the news">
          {AREAS.map(([id, name]) => <button key={id} type="button" aria-pressed={id === area} onClick={() => setArea(id)}>{name}</button>)}
        </div>
        <ul className={styles.cuttings}>
          {items.map((n) => (
            <li key={n.url}>
              <figure className={styles.thumb}>
                <a href={n.url} target="_blank" rel="noopener noreferrer" tabIndex={-1}>
                  <img {...small(PHOTOS[n.pic].src, 413)} width={PHOTOS[n.pic].w} height={PHOTOS[n.pic].h} alt={n.alt} data-at={n.at} data-model={PHOTOS[n.pic].model} loading="lazy" decoding="async" />
                </a>
                <figcaption><Credit id={n.pic} /></figcaption>
              </figure>
              <p className={styles.paper}><b>{n.paper}</b><time dateTime={n.date}>{day(n.date)}</time></p>
              <h4>{n.title}</h4>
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
              <img {...small(picture(p.picture), 413)} alt="" loading="lazy" decoding="async" />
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
