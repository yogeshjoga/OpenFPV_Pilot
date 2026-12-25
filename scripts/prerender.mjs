// Runs after `vite build`. The site is a single-page app, so every address would otherwise serve the same bare HTML. This writes a real
// HTML file for each public page (its own title, description, canonical address, social-share tags, structured data and the page's text),
// and a sitemap, so search engines and AI assistants read what each page is about before any script runs. The app replaces the text
// as soon as it loads.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ROUTES, SITE } from '../src/seo/site.js'
import { POSTS, anchor, coverOf, partsOf, picture, textParts, wordCount } from '../src/data/posts.js'

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const template = readFileSync(join(dist, 'index.html'), 'utf8')
const today = new Date().toISOString().slice(0, 10)

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const abs = (path) => (path.startsWith('http') ? path : `${SITE.url}${path === '/' ? '/' : path}`)
const ld = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`

const organisation = {
  '@context': 'https://schema.org',
  '@type': ['EducationalOrganization', 'Organization'],
  '@id': `${SITE.url}/#organization`,
  name: SITE.name,
  alternateName: SITE.alternateNames,
  url: SITE.url,
  sameAs: SITE.sameAs,
  logo: abs(SITE.logo),
  image: abs(SITE.ogImage),
  description: 'EGIRE Robotics trains students, colleges and professionals in India in FPV drone piloting, drone building, AI and robotics.',
  email: SITE.email,
  telephone: SITE.phone,
  areaServed: { '@type': 'Country', name: 'India' },
  knowsAbout: ['FPV drones', 'Drone piloting', 'Drone building', 'Drone workshops for colleges', 'Robotics', 'Artificial intelligence', 'ROS 2', 'Drone mapping', 'Agriculture drones'],
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', telephone: SITE.phone, email: SITE.email, areaServed: 'IN', availableLanguage: ['English', 'Telugu', 'Hindi'] }],
}
/** Every picture of a post, the wide one first. */
const picturesOf = (post) => [coverOf(post), ...new Set(post.sections.filter((s) => s.pic).map((s) => picture(s.pic.id).src))]

const website = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE.url}/#website`, url: SITE.url, name: SITE.name, inLanguage: SITE.language, publisher: { '@id': `${SITE.url}/#organization` } }

function structuredData(route) {
  const blocks = []
  if (route.path === '/') blocks.push(organisation, website)
  const crumbs = [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE.url}/` }]
  if (route.path !== '/') crumbs.push({ '@type': 'ListItem', position: 2, name: route.h1, item: abs(route.path) })
  if (route.path !== '/') blocks.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: route.post ? [crumbs[0], { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE.url}/blog` }, { '@type': 'ListItem', position: 3, name: route.h1, item: abs(route.path) }] : crumbs })
  if (route.path === '/blog') {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'Blog',
      '@id': `${SITE.url}/blog#blog`,
      name: 'EGIRE Robotics blog',
      url: abs('/blog'),
      inLanguage: SITE.language,
      publisher: { '@id': `${SITE.url}/#organization` },
      blogPost: POSTS.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: abs(`/blog/${p.slug}`), datePublished: p.published, dateModified: p.updated, image: abs(coverOf(p)) })),
    })
  }
  if (route.post) {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: route.post.title,
      description: route.post.description,
      keywords: route.post.keywords.join(', '),
      articleSection: route.post.category,
      wordCount: wordCount(route.post),
      datePublished: route.post.published,
      dateModified: route.post.updated,
      inLanguage: SITE.language,
      mainEntityOfPage: abs(route.path),
      image: picturesOf(route.post).map(abs),
      // the authors are teams of ours, not single people
      author: { '@type': 'Organization', name: route.post.author === SITE.name ? SITE.name : `${SITE.name}, ${route.post.author}`, url: abs('/about') },
      ...(route.post.sources && { citation: route.post.sources.map(([, url]) => url) }),
      publisher: { '@type': 'Organization', name: SITE.name, logo: { '@type': 'ImageObject', url: abs(SITE.logo) } },
    })
    if (route.post.faq?.length) {
      blocks.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: route.post.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) })
    }
  }
  if (route.path === '/workshops') {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: 'FPV drone piloting workshop',
      description: 'A hands-on FPV drone piloting workshop that starts in a simulator and moves to real flying, with a certificate for each skill grade.',
      provider: { '@id': `${SITE.url}/#organization` },
      inLanguage: 'en',
      educationalCredentialAwarded: 'Certificate',
    })
  }
  return blocks.map(ld).join('\n    ')
}

function head(route) {
  const url = abs(route.path)
  const image = abs(route.post ? coverOf(route.post) : SITE.ogImage)
  const type = route.post ? 'article' : 'website'
  const keywords = (route.post?.keywords ?? route.keywords ?? []).join(', ')
  return `<!--seo:start-->
    <title>${esc(route.title)}</title>
    <meta name="description" content="${esc(route.description)}" />
    <link rel="canonical" href="${url}" />
    ${keywords ? `<meta name="keywords" content="${esc(keywords)}" />` : ''}
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <meta name="author" content="${esc(SITE.name)}" />
    <meta property="og:site_name" content="${esc(SITE.name)}" />
    <meta property="og:locale" content="en_IN" />
    <meta property="og:type" content="${type}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${esc(route.title)}" />
    <meta property="og:description" content="${esc(route.description)}" />
    ${route.post ? `<meta property="article:published_time" content="${route.post.published}" />
    <meta property="article:modified_time" content="${route.post.updated}" />
    <meta property="article:section" content="${esc(route.post.category)}" />
    ${route.post.keywords.map((k) => `<meta property="article:tag" content="${esc(k)}" />`).join(' ')}` : ''}
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="${route.post ? 675 : 630}" />
    <meta property="og:image:alt" content="${esc(route.post ? route.post.cover.alt : `${SITE.name}: ${SITE.tagline}`)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(route.title)}" />
    <meta name="twitter:description" content="${esc(route.description)}" />
    <meta name="twitter:image" content="${image}" />
    <meta name="geo.region" content="IN" />
    <meta name="geo.placename" content="India" />
    ${structuredData(route)}
    <!--seo:end-->`
}

const rich = (text) => textParts(text).map((part) => (typeof part === 'string' ? esc(part) : `<a href="${part.to}">${esc(part.text)}</a>`)).join('')

function pictureHtml(pic) {
  const file = picture(pic.id)
  const credit = file.page ? `Photo: <a href="${esc(file.page)}">${esc(file.by)}, ${esc(file.licence)}</a>` : `${file.model ? '3D model' : 'Photo'}: ${esc(file.by)}`
  return `<figure><img src="${file.src}" alt="${esc(pic.alt)}" width="${file.w}" height="${file.h}" loading="lazy"><figcaption>${esc(pic.caption)} ${credit}</figcaption></figure>`
}

/** One part of an article, in the same order as on the page. */
const items = (list) => list.map((t) => `<li>${rich(t)}</li>`).join('')
const cells = (tag, row) => `<tr>${row.map((c) => `<${tag}>${esc(c)}</${tag}>`).join('')}</tr>`
const PART = {
  p: (list) => list.map((t) => `<p>${rich(t)}</p>`).join(''),
  table: (t) => `<table><thead>${cells('th', t.head)}</thead><tbody>${t.rows.map((row) => cells('td', row)).join('')}</tbody></table>`,
  steps: (list) => `<ol>${items(list)}</ol>`,
  list: (list) => `<ul>${items(list)}</ul>`,
  tip: (t) => `<p>${rich(t)}</p>`,
  pic: pictureHtml,
}
const sectionHtml = (s) => `<h2 id="${anchor(s.h)}">${esc(s.h)}</h2>${partsOf(s).map(([kind, value]) => PART[kind](value)).join('')}`

function body(route) {
  const link = (path) => `<a href="${path}">${esc(ROUTES.find((r) => r.path === path)?.h1 ?? path)}</a>`
  const parts = [`<h1>${esc(route.h1)}</h1>`]
  if (route.post) {
    parts.push(`<img src="${coverOf(route.post)}" alt="${esc(route.post.cover.alt)}" width="1200" height="675">`, `<p>${esc(route.post.intro)}</p>`, ...route.post.sections.map(sectionHtml))
    if (route.post.lesson) parts.push(`<p><a href="${route.post.lesson.to}">${esc(route.post.lesson.text)}</a></p>`)
    if (route.post.faq?.length) parts.push('<h2>Frequently asked questions</h2>', ...route.post.faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`))
    if (route.post.sources) parts.push('<h2>Sources</h2>', `<ul>${route.post.sources.map(([name, url]) => `<li><a href="${esc(url)}">${esc(name)}</a></li>`).join('')}</ul>`)
    parts.push(`<p>Topics: ${esc(route.post.keywords.join(', '))}</p>`)
  } else {
    parts.push(...(route.body ?? []).map((p) => `<p>${esc(p)}</p>`))
  }
  const links = (route.links ?? []).filter((p) => ROUTES.some((r) => r.path === p))
  if (links.length) parts.push(`<p>${links.map(link).join(' · ')}</p>`)
  parts.push(`<p>${esc(SITE.name)} · ${esc(SITE.email)} · ${esc(SITE.phone)}</p>`)
  return `<div class="seo-static">${parts.join('')}</div>`
}

function render(route) {
  let html = template
  html = /<!--seo:start-->[\s\S]*?<!--seo:end-->/.test(html) ? html.replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, head(route)) : html.replace('</head>', `${head(route)}\n  </head>`)
  html = html.replace('<div id="root">', `<div id="root">${body(route)}`)
  return html
}

for (const route of ROUTES) {
  const html = render(route)
  if (route.path === '/') {
    writeFileSync(join(dist, 'index.html'), html)
  } else {
    const dir = join(dist, ...route.path.split('/').filter(Boolean))
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'index.html'), html)
  }
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${ROUTES.map((r) => `  <url><loc>${abs(r.path)}</loc><lastmod>${r.post?.updated ?? today}</lastmod><changefreq>${r.path === '/' || r.path === '/blog' ? 'weekly' : 'monthly'}</changefreq><priority>${r.priority.toFixed(1)}</priority>${r.post ? picturesOf(r.post).map((src) => `<image:image><image:loc>${abs(src)}</image:loc></image:image>`).join('') : ''}</url>`).join('\n')}
</urlset>
`
writeFileSync(join(dist, 'sitemap.xml'), sitemap)
console.log(`prerender: ${ROUTES.length} pages and a sitemap with ${ROUTES.length} addresses (${POSTS.length} blog posts)`)
