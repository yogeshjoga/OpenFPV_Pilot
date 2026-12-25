import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Download } from 'lucide-react'
import StarRating from '@components/ui/StarRating'
import VideoCarousel from '@components/sections/VideoCarousel'
// import PartnersSection from '@components/sections/PartnersSection' // not wanted in the gallery
import { PROFILES } from '@config/social'
import { fetchReviews } from '@lib/siteApi'
import { GRADE_BROCHURES } from '@data/brochures'
import gallery from '@data/galleryStatic.json'
import AlbumCard from './AlbumCard.jsx'
import { plural } from './format.js'
import styles from './Landing.module.css'

// The gallery's first page answers two questions for a college: what have they done, and what would we get?
// Every photo is from our own workshops. The posts are written in the style of our social pages; they are not copies of
// posts there, so they show no likes or comments. The student words come from the reviews students gave (see siteApi).

const SETS = new Map(gallery.albums.flatMap((a) => a.images.map((i) => [i.id, { ...i, album: a.id }])))
const photo = (id, size = 'thumb') => `/gallery/${SETS.get(id).set}/${size}/${id}.webp`
// lighter copies, 1400 px wide, of the few photos shown large on this page
const story = (id) => `/gallery/story/${id}.webp`
const ALBUM = (id) => `/gallery/${gallery.folders[0].slug}/${id}`

const DAYS = [
  { id: 'roph7317', alt: 'A student holds a small drone while a trainer explains it', title: 'A drone in your hand', text: 'Students hold a real drone, look at its parts and ask questions. A trainer sits with them, not in front of them.' },
  { id: 'roph7299', alt: 'A group of students around laptops in the computer lab', title: 'Practice on the simulator', text: 'Students practise in the computer lab, where a crash costs nothing.' },
  { id: 'roph7305', alt: 'Five participants with goggles and controllers in front of the workshop banner', title: 'Goggles on', text: 'Teams get to know the controller and the video goggles.' },
  { id: 'roph9549', alt: 'A large circle of students around a table under palm trees', title: 'Out in the open', text: 'The whole group comes together outside for the field demonstration.' },
  { id: 'roph7396', alt: 'Two trainers and a student with controllers and goggles on an open court', title: 'Flying for real', text: 'Flying practice outdoors, with a trainer standing beside you.' },
]

const GRADES = [
  { grade: 'Grade 3', name: 'Simulation Skill', time: '7 days, 15 hours', gets: ['Theory: how drones work, physics and the rules', 'Simulator practice in teams, with shared controllers', 'Grade 3 certificate'] },
  { grade: 'Grade 2', name: 'Moderate Skill', time: '10 days, 40 hours', gets: ['A controller for each student', 'Simulator training up to Acro mode', 'Real flying with cinewhoops, indoors and outdoors', 'Grade 2 certificate'] },
  { grade: 'Grade 1', name: 'Professional', time: '15 days, 70 hours', gets: ['Everything in Grade 2', 'Build an FPV drone from parts: soldering, batteries, set-up', 'AI and machine learning on a drone', 'Professional certificate'] },
]

const LIMIT = 260
const tidy = (text) => text.replace(/\p{Extended_Pictographic}\uFE0F?/gu, '').trim().replace(/\s+/g, ' ')
function shorten(clean) {
  const cut = clean.slice(0, LIMIT)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[.,;:!?-]+$/, '')}...`
}

const NETWORK = { instagram: 'Instagram', linkedin: 'LinkedIn' }

function Post({ on, children, text }) {
  return (
    <article className={styles.post} data-on={on}>
      <header>
        <img src="/icon-192.png" alt="" width="44" height="44" />
        <div><b>EGIRE Robotics</b><span>{on === 'instagram' ? '@egirerobotics' : 'Drone training and research'}</span></div>
      </header>
      {on === 'linkedin' && <p>{text}</p>}
      {children}
      {on === 'instagram' && <p>{text}</p>}
      <a href={PROFILES[on]} target="_blank" rel="noreferrer">See us on {NETWORK[on]}</a>
    </article>
  )
}

// several photos in one post, moved with a swipe or the arrows
function Swipe({ ids, label }) {
  const track = useRef(null)
  const [at, setAt] = useState(0)
  const go = (to) => track.current.scrollTo({ left: to * track.current.clientWidth, behavior: 'smooth' })
  return (
    <div className={styles.swipe} role="group" aria-label={label}>
      <div ref={track} className={styles.track} tabIndex={0} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {ids.map((id, i) => <img key={id} src={photo(id)} alt={`${label}, photo ${i + 1}`} loading="lazy" decoding="async" />)}
      </div>
      {at > 0 && <button type="button" data-side="left" onClick={() => go(at - 1)} aria-label="Previous photo"><ChevronLeft size={20} aria-hidden="true" /></button>}
      {at < ids.length - 1 && <button type="button" data-side="right" onClick={() => go(at + 1)} aria-label="Next photo"><ChevronRight size={20} aria-hidden="true" /></button>}
      <span className={styles.dots} aria-hidden="true">{ids.map((id, i) => <i key={id} data-on={i === at || undefined} />)}</span>
    </div>
  )
}

// four photos in one block; the last one says how many more there are
function Grid({ ids, more, to }) {
  return (
    <Link to={to} className={styles.grid} aria-label={`Open the album, ${more} more photos`}>
      {ids.map((id, i) => <span key={id}><img src={photo(id)} alt="" loading="lazy" decoding="async" />{i === ids.length - 1 && <b>+{more}</b>}</span>)}
    </Link>
  )
}

function Review({ review }) {
  const [open, setOpen] = useState(false)
  const text = tidy(review.comment)
  const long = text.length > LIMIT
  return (
    <figure className={styles.review}>
      <StarRating value={review.rating} size={18} />
      <blockquote>{long && !open ? shorten(text) : text}</blockquote>
      {long && <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Show less' : 'Read all of it'}</button>}
      <figcaption><b>{review.name}</b>{review.subtitle && <span>{review.subtitle}</span>}</figcaption>
    </figure>
  )
}

const POSTS = [
  <Post key="teams" on="instagram" text="Team by team, with their controllers and goggles.">
    <Swipe label="Workshop teams" ids={['roph7285', 'roph7282', 'roph7304', 'roph7294', 'roph7307']} />
  </Post>,
  <Post key="lab" on="linkedin" text="From the computer lab at Sri Sivani Engineering College, Etcherla: simulator practice and hands-on time with the drones, part of our FPV drone piloting workshop from 28 September to 7 October 2026.">
    <Grid ids={['roph7249', 'roph7311', 'roph7313', 'roph7242']} more={5} to={ALBUM('sivani-classroom')} />
  </Post>,
  <Post key="whoop" on="instagram" text="This is how small a real FPV drone can be. The rings around the propellers keep fingers and walls safe.">
    <img className={styles.tall} src={photo('roph9616')} alt="A trainer in goggles holding a tiny drone in one hand" loading="lazy" />
  </Post>,
  <Post key="field" on="linkedin" text="Outdoors at last. The field demonstration and flying practice, with our trainers beside the students.">
    <Grid ids={['roph9545', 'roph7380', 'roph7404', 'roph9554']} more={10} to={ALBUM('sivani-flying')} />
  </Post>,
  <Post key="crew" on="instagram" text="The people who teach you.">
    <Swipe label="The EGIRE Robotics team" ids={['roph9613', 'roph9630', 'roph9639']} />
  </Post>,
]

export default function Landing({ folders, photoCount }) {
  const [data, setData] = useState(null)
  useEffect(() => {
    let live = true
    fetchReviews().then((d) => live && setData(d)).catch(() => {})
    return () => { live = false }
  }, [])
  const reviews = data?.reviews ?? []
  const stats = data?.stats
  // a post, a student's words, a post, and so on
  const wall = POSTS.flatMap((post, i) => [post, ...reviews.slice(i, i + 1).map((r) => <Review key={r.id} review={r} />)])
  const rest = reviews.slice(POSTS.length, POSTS.length + 1).map((r) => <Review key={r.id} review={r} />)

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        {/* cropped close to the people, with the same space on both sides. The whole photo is story('sivani-group') */}
        <img src={story('sivani-hero')} srcSet={`${story('sivani-hero-small')} 1000w, ${story('sivani-hero')} 1694w`} sizes="100vw" alt="The participants of the workshop at Sri Sivani Engineering College with the EGIRE Robotics team" width="1694" height="1006" fetchPriority="high" />
        <div className={styles.heroText}>
          <h1>This is what happens when we come to a college</h1>
          <p>Sri Sivani Engineering College, Etcherla, 28 September to 7 October 2026: our FPV drone piloting workshop, in pictures and in the students&apos; own words.</p>
          <div className={styles.go}>
            <Link to="/enquire?type=college" className={styles.primary}>Invite us to your college</Link>
            <a href="#albums" className={styles.secondary}>See all {photoCount} photos</a>
          </div>
        </div>
      </header>

      <section className={`container ${styles.days}`} aria-labelledby="days-title">
        <h2 id="days-title">From the first question to the first flight</h2>
        <ol>
          {DAYS.map((d) => (
            <li key={d.id}>
              <img src={story(d.id)} alt={d.alt} width="3" height="2" loading="lazy" decoding="async" />
              <div><h3>{d.title}</h3><p>{d.text}</p></div>
            </li>
          ))}
        </ol>
        <figure className={styles.finish}>
          <img src={story('sivani-certificates')} alt="All participants in front of the college, holding their certificates" width="2000" height="879" loading="lazy" />
          <figcaption>Certificates for the participants</figcaption>
        </figure>
      </section>

      <VideoCarousel />

      <section className={`container ${styles.block}`} aria-labelledby="wall-title">
        <header className={styles.wallHead}>
          <h2 id="wall-title">Moments and words from the workshop</h2>
          {stats && <p className={styles.rating}><b>{stats.average.toFixed(1)}</b><span><StarRating value={stats.average} size={20} />from {stats.count} student ratings</span></p>}
        </header>
        <div className={styles.wall}>{wall}{rest}</div>
      </section>

      <section className={styles.offer} aria-labelledby="offer-title">
        <div className="container">
          <h2 id="offer-title">What your college gets</h2>
          <p>Three workshops, from a first look to building a drone. Our trainers come to your college, and we choose the topics to suit your branch.</p>
          <div className={styles.grades}>
            {GRADES.map((g) => {
              const book = GRADE_BROCHURES.find((b) => b.grade === g.grade)
              return (
                <article key={g.grade}>
                  <div className={styles.gradeHead}>
                    <a href={book.file} target="_blank" rel="noopener noreferrer" aria-label={`Open the ${g.grade} brochure`}><img src={book.cover} alt={`Cover of the ${g.grade} brochure`} width="640" height="905" loading="lazy" decoding="async" /></a>
                    <div>
                      <h3>{g.grade}: {g.name}</h3>
                      <b>{g.time}</b>
                      <p>{book.start}</p>
                    </div>
                  </div>
                  <ul>{g.gets.map((x) => <li key={x}>{x}</li>)}</ul>
                  <p className={styles.suits}>Good for: {book.suits}</p>
                  <div className={styles.book}>
                    <a href={book.file} download={book.fileName}><Download size={18} aria-hidden="true" /> Download the brochure (PDF, {book.size})</a>
                    <a href={book.file} target="_blank" rel="noopener noreferrer" aria-label={`Read the ${g.grade} brochure online`}>Read online</a>
                  </div>
                </article>
              )
            })}
          </div>
          <div className={styles.go}>
            <Link to="/enquire?type=college" className={styles.light}>Invite us to your college</Link>
            <Link to="/workshops" className={styles.outline}>Compare the workshops</Link>
          </div>
        </div>
      </section>

      <section id="albums" className={`container ${styles.block}`} aria-labelledby="albums-title">
        <h2 id="albums-title">All the albums</h2>
        {folders.map((f) => (
          <div key={f.id} className={styles.folder}>
            {folders.length > 1 && <h3><Link to={`/gallery/${f.slug}`}>{f.name}</Link> <span>{plural(f.photoCount, 'photo')}</span></h3>}
            <div className={styles.albums}>{f.albums.map((a) => <AlbumCard key={a.id} folder={f} album={a} />)}</div>
          </div>
        ))}
      </section>

      {/* <PartnersSection /> */}
    </div>
  )
}
