// The one list behind the blog: the first guides and articles, what was added to them later, and the new articles. Plain data, shared by
// the site and the build step that writes each page's search-engine HTML.
//
// A post:    slug, title, description, keywords, category, author, published, updated, cover, lesson, intro, sections, faq, sources
// A section: h (heading), p (paragraphs), table { head, rows }, steps (numbered), list (bullets), tip (one sentence), pic
// The parts of a section are shown in the order they are written in, so a table can stand before or after its text.
// A picture: { id, alt, caption }. The id is a photo in photos.js or one of our own 3D pictures in blog/renders.js.
// A text may hold links to our own pages, written as [words](/address).
import { PICTURES } from '../lib/img.js'
import { GUIDES } from './guides.js'
import { ARTICLES } from './blogPosts.js'
import { MORE } from './blog/more.js'
import { BUILD } from './blog/build.js'
import { FLY } from './blog/fly.js'
import { WORK } from './blog/work.js'
import { RENDERS } from './blog/renders.js'
import { PHOTOS } from './photos.js'

const guides = GUIDES.map((g) => ({ ...g, category: 'Guides', author: 'EGIRE Robotics', published: g.updated }))

/** An early post with its pictures, corrections and new sections. */
function withMore(post) {
  const more = MORE[post.slug]
  if (!more) return post
  const { pics = {}, replace = {}, add = [], moreFaq = [], ...rest } = more
  const sections = post.sections.map((s) => replace[s.h] ?? (pics[s.h] ? { ...s, pic: pics[s.h] } : s))
  return { ...post, ...rest, sections: [...sections, ...add], faq: rest.faq ?? [...(post.faq ?? []), ...moreFaq] }
}

const LINK = /\[([^\]]+)\]\((\/[^)]*)\)/g

/** A text cut into plain words and links: ['Read ', { text: 'this', to: '/blog/x' }, ' first.'] */
export function textParts(text) {
  const parts = []
  let at = 0
  for (const m of text.matchAll(LINK)) {
    if (m.index > at) parts.push(text.slice(at, m.index))
    parts.push({ text: m[1], to: m[2] })
    at = m.index + m[0].length
  }
  if (at < text.length) parts.push(text.slice(at))
  return parts
}

const plain = (text) => text.replace(LINK, '$1')
const sectionTexts = (s) => [...(s.p ?? []), ...(s.steps ?? []), ...(s.list ?? []), ...(s.table ? [...s.table.head, ...s.table.rows.flat()] : []), ...(s.tip ? [s.tip] : [])]

const PARTS = ['p', 'table', 'steps', 'list', 'tip', 'pic']
/** The parts of a section in the order they were written: [['p', [...]], ['table', {...}]] */
export const partsOf = (section) => Object.entries(section).filter(([kind]) => PARTS.includes(kind))

/** Every word a reader sees in the article, without the questions. */
export const wordCount = (post) => [post.intro, ...post.sections.flatMap((s) => [s.h, ...sectionTexts(s)])].map(plain).join(' ').split(/\s+/).length

/** The address of a heading on its page. */
export const anchor = (heading) => heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** A picture's file, size and credit. */
export function picture(id) {
  if (PHOTOS[id]) return PHOTOS[id]
  const size = RENDERS[id]
  return size && { src: `/academy/${id}.webp${PICTURES}`, w: size[0], h: size[1], by: 'EGIRE Robotics', model: true }
}

/** The wide picture for cards, the top of the post and shared links. Made by scripts/blog_covers.py. */
export const coverOf = (post) => `/blog-covers/${post.slug}.jpg${PICTURES}`

/** Newest first. */
export const POSTS = [...BUILD, ...FLY, ...WORK, ...[...guides, ...ARTICLES].map(withMore)]
  .map((p) => ({ ...p, readMinutes: Math.max(2, Math.round(wordCount(p) / 200)) }))
  .sort((a, b) => b.published.localeCompare(a.published) || a.title.localeCompare(b.title))

export const postBySlug = (slug) => POSTS.find((p) => p.slug === slug)
export const CATEGORIES = [...new Set(POSTS.map((p) => p.category))]

/** The order in which a beginner should read, shown at the top of the blog. */
export const PATH = [
  ['Understand', 'how-does-a-drone-fly'],
  ['Learn to fly', 'learn-fpv-piloting'],
  ['Design', 'how-to-design-fpv-drone'],
  ['Build', 'solder-fpv-drone'],
  ['Debug', 'fpv-drone-troubleshooting'],
  ['Work', 'drone-robotics-careers-india'],
]

/** Other posts to read next: same category first, then the rest. */
export const relatedPosts = (post, count = 3) => [
  ...POSTS.filter((p) => p.slug !== post.slug && p.category === post.category),
  ...POSTS.filter((p) => p.slug !== post.slug && p.category !== post.category),
].slice(0, count)

/** Keywords of a post as one list, for the page's meta tag. */
export const keywordList = (post) => (post.keywords ?? []).join(', ')
