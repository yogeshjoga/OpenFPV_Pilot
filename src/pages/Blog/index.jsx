import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowRight, Lightbulb } from 'lucide-react'
import Markdown from 'react-markdown'
import PageWrapper from '@components/layout/PageWrapper'
import { Spinner } from '@components/ui/Loader'
import useDocumentMeta from '@lib/useDocumentMeta'
import { fetchBlogPosts } from '@lib/siteApi'
import { Credit } from '@components/lesson/Photo'
import { POSTS, PATH, CATEGORIES, anchor, coverOf, keywordList, partsOf, picture, postBySlug, relatedPosts, textParts } from '@data/posts'
import { small } from '@lib/img'
import styles from './Blog.module.css'

const dateText = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

/** Posts written in the CRM and not already in the code, so a new post still appears without a release. */
function useCrmPosts() {
  const [rows, setRows] = useState([])
  useEffect(() => {
    let live = true
    fetchBlogPosts()
      .then((posts) => live && setRows(posts.filter((p) => !postBySlug(p.id)).map((p) => ({
        slug: p.id,
        title: p.title,
        description: p.excerpt,
        category: p.category || 'General',
        author: p.author,
        published: new Date(p.date).toString() === 'Invalid Date' ? new Date().toISOString() : new Date(p.date).toISOString(),
        readText: p.readTime,
        markdown: p.content,
        cover: p.cover,
        keywords: [],
      }))))
      .catch(() => {})
    return () => { live = false }
  }, [])
  return rows
}

function BlogList() {
  useDocumentMeta(
    'Learn FPV Drones, Agri Robotics and AI: Guides with Pictures | EGIRE Robotics',
    'Learn to fly, design, build and debug FPV drones, with pictures. Guides on drone rules in India, DJI drones, agriculture drones, robotics and careers.',
    'FPV drone blog India, drone guides India, drone rules India, build FPV drone, DJI vs FPV, drone pilot training, EGIRE Robotics',
  )
  const crm = useCrmPosts()
  const [category, setCategory] = useState('All')
  const all = useMemo(() => [...POSTS, ...crm].sort((a, b) => b.published.localeCompare(a.published)), [crm])
  const categories = useMemo(() => ['All', ...new Set([...CATEGORIES, ...crm.map((p) => p.category)])], [crm])
  const shown = category === 'All' ? all : all.filter((p) => p.category === category)
  return (
    <PageWrapper>
      <section className={styles.hero}>
        <div className="container">
          <p className={styles.kicker}>EGIRE Robotics blog</p>
          <h1 className={styles.title}>Learn drones and robotics, one clear guide at a time</h1>
          <p className={styles.lead}>How to fly, design, build and repair a drone, what the rules in India say, how robots work on farms, and where the jobs are. Written by the team that teaches it.</p>
          <ol className={styles.path} aria-label="Read in this order">
            {PATH.map(([step, slug]) => <li key={slug}><Link to={`/blog/${slug}`}>{step}</Link></li>)}
          </ol>
          <ul className={styles.filters} aria-label="Filter by topic">
            {categories.map((c) => (
              <li key={c}>
                <button type="button" className={`${styles.filter} ${c === category ? styles.filterOn : ''}`} aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className={styles.listSection}>
        <div className={`container ${styles.cards}`}>
          {shown.map((p) => (
            <article key={p.slug} className={styles.card}>
              <CardCover post={p} />
              <div className={styles.cardMeta}>
                <span className={styles.category}>{p.category}</span>
                <span>{p.readText ?? `${p.readMinutes} min read`}</span>
              </div>
              <h2><Link to={`/blog/${p.slug}`}>{p.title}</Link></h2>
              <p>{p.description}</p>
              <Link to={`/blog/${p.slug}`} className={styles.more}>Read the article <ArrowRight size={16} aria-hidden="true" /></Link>
            </article>
          ))}
        </div>
      </section>
    </PageWrapper>
  )
}

/** The picture of a post in the list. Posts from the CRM bring their own address, or none. */
function CardCover({ post }) {
  const src = post.sections ? coverOf(post) : post.cover
  return src ? <img {...small(src, 384)} alt="" width="1200" height="675" loading="lazy" decoding="async" className={styles.cardCover} /> : null
}

const Text = ({ children }) => textParts(children).map((part, i) => (typeof part === 'string' ? part : <Link key={i} to={part.to} className={styles.inlineLink}>{part.text}</Link>))

function Picture({ pic }) {
  const file = picture(pic.id)
  return (
    <figure className={styles.figure}>
      <img {...small(file.src, 720)} alt={pic.alt} width={file.w} height={file.h} data-model={file.model} loading="lazy" decoding="async" />
      <figcaption>{pic.caption} <Credit id={pic.id} file={file} /></figcaption>
    </figure>
  )
}

function Table({ table }) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead><tr>{table.head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
        <tbody>{table.rows.map((row) => <tr key={row[0]}>{row.map((cell, i) => (i ? <td key={i}>{cell}</td> : <th key={i} scope="row">{cell}</th>))}</tr>)}</tbody>
      </table>
    </div>
  )
}

const items = (list) => list.map((t) => <li key={t}><Text>{t}</Text></li>)

function Part({ kind, value }) {
  if (kind === 'table') return <Table table={value} />
  if (kind === 'steps') return <ol className={styles.steps}>{items(value)}</ol>
  if (kind === 'list') return <ul className={styles.bullets}>{items(value)}</ul>
  if (kind === 'pic') return <Picture pic={value} />
  if (kind === 'tip') return <p className={styles.tip}><Lightbulb size={20} aria-hidden="true" /> <span><Text>{value}</Text></span></p>
  return value.map((t) => <p key={t} className={styles.p}><Text>{t}</Text></p>)
}

function Section({ s }) {
  return (
    <section>
      <h2 id={anchor(s.h)} className={styles.h2}>{s.h}</h2>
      {partsOf(s).map(([kind, value]) => <Part key={kind} kind={kind} value={value} />)}
    </section>
  )
}

function PostBody({ post }) {
  if (post.markdown) return <div className={styles.markdown}><Markdown>{post.markdown}</Markdown></div>
  return (
    <>
      <p className={styles.p}>{post.intro}</p>
      <nav className={styles.contents} aria-label="In this article">
        <h2>In this article</h2>
        <ol>{post.sections.map((s) => <li key={s.h}><a href={`#${anchor(s.h)}`}>{s.h}</a></li>)}</ol>
      </nav>
      {post.sections.map((s) => <Section key={s.h} s={s} />)}
      {post.lesson && (
        <aside className={styles.lesson}>
          <Link to={post.lesson.to}>{post.lesson.text} <ArrowRight size={18} aria-hidden="true" /></Link>
          <span>Free in our Academy, with sign-in.</span>
        </aside>
      )}
      {post.faq?.length > 0 && (
        <section>
          <h2 className={styles.h2}>Frequently asked questions</h2>
          {post.faq.map((f) => (
            <div key={f.q} className={styles.faq}>
              <h3>{f.q}</h3>
              <p>{f.a}</p>
            </div>
          ))}
        </section>
      )}
      {post.sources?.length > 0 && (
        <section className={styles.sources}>
          <h2>Sources</h2>
          <ul>{post.sources.map(([name, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{name}</a></li>)}</ul>
        </section>
      )}
    </>
  )
}

function Post({ post }) {
  useDocumentMeta(`${post.title} | EGIRE Robotics`, post.description, keywordList(post))
  const related = relatedPosts(post)
  return (
    <PageWrapper>
      <article className={styles.article}>
        <div className="container">
          <nav className={styles.crumbs} aria-label="Breadcrumb"><Link to="/">Home</Link> / <Link to="/blog">Blog</Link></nav>
          <h1 className={styles.title}>{post.title}</h1>
          <p className={styles.meta}>
            <span className={styles.category}>{post.category}</span>
            <span>By {post.author}</span>
            <span>{dateText(post.updated ?? post.published)}</span>
            <span>{post.readText ?? `${post.readMinutes} min read`}</span>
          </p>
          {post.sections
            ? (
              <figure className={styles.coverFigure}>
                <img {...small(coverOf(post), 860)} alt={post.cover.alt} width="1200" height="675" fetchPriority="high" className={styles.cover} />
                <figcaption><Credit id={post.cover.id} file={picture(post.cover.id)} /></figcaption>
              </figure>
            )
            : post.cover && <img src={post.cover} alt="" className={styles.cover} />}
          <PostBody post={post} />
          {post.keywords?.length > 0 && (
            <div className={styles.topics}>
              <h2>Topics</h2>
              <ul className={styles.tags}>{post.keywords.map((k) => <li key={k}>{k}</li>)}</ul>
            </div>
          )}
          <aside className={styles.cta}>
            <h2>Learn it hands-on</h2>
            <p>EGIRE Robotics runs FPV piloting, building and robotics workshops for colleges and individuals across India.</p>
            <Link to="/workshops" className={styles.button}>See the workshops <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link to="/enquire" className={styles.ghost}>Send an enquiry</Link>
          </aside>
          <nav className={styles.related} aria-label="More articles">
            <h2>Keep reading</h2>
            <ul>{related.map((r) => <li key={r.slug}><Link to={`/blog/${r.slug}`}>{r.title}</Link></li>)}</ul>
          </nav>
        </div>
      </article>
    </PageWrapper>
  )
}

/** A post that is not in the code: it may be one written in the CRM, which loads after the page. */
function CrmPost({ slug }) {
  const crm = useCrmPosts()
  const [waited, setWaited] = useState(false)
  useEffect(() => { const t = setTimeout(() => setWaited(true), 4000); return () => clearTimeout(t) }, [])
  const post = crm.find((p) => p.slug === slug)
  if (post) return <Post post={post} />
  if (waited) return <Navigate to="/blog" replace />
  return <PageWrapper><div className="container"><Spinner label="Loading the article" /></div></PageWrapper>
}

export default function Blog() {
  const { slug } = useParams()
  if (!slug) return <BlogList />
  const post = postBySlug(slug)
  return post ? <Post post={post} /> : <CrmPost slug={slug} />
}
