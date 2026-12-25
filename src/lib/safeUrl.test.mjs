import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { jsonForScript, safeNext, safeWebUrl, safeYoutubeId } from './safeUrl.js'

test('after signing in, people only go to pages of this site', () => {
  for (const ok of ['/training', '/blog/first-drone?from=menu#top', '/', '/drone-lab/3d']) assert.equal(safeNext(ok, '/home'), ok)
  const bad = ['//evil.example', '/\\evil.example', '\\\\evil.example', '/\t/evil.example', '/\n/evil.example', '/\r\\evil.example', '/.//evil.example', '/a/..//evil.example',
    'https://evil.example', 'javascript:alert(1)', 'evil.example', ' /training', '', null, undefined, 7, {}]
  for (const value of bad) assert.equal(safeNext(value, '/home'), '/home', JSON.stringify(value))
})

test('links from the CRM open only web pages', () => {
  assert.equal(safeWebUrl('https://college.example/about'), 'https://college.example/about')
  assert.equal(safeWebUrl('http://college.example/'), 'http://college.example/')
  for (const value of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html,x', 'college', '', null, undefined]) assert.equal(safeWebUrl(value), '', String(value))
})

test('only a real YouTube id reaches the player address', () => {
  assert.equal(safeYoutubeId('dQw4w9WgXcQ'), 'dQw4w9WgXcQ')
  for (const value of ['../../evil', 'dQw4w9WgXcQ?list=x', 'short', '', null]) assert.equal(safeYoutubeId(value), '')
})

test('page data cannot close its own script tag', () => {
  const text = jsonForScript({ a: '</script><script>alert(1)</script>' })
  assert.ok(!text.includes('<'))
  assert.equal(JSON.parse(text).a, '</script><script>alert(1)</script>')
})

test('every page is sent with the protection headers', () => {
  const { headers } = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'))
  // The same matching the host does: a rule applies when its pattern fits the whole address
  const sent = (path) => Object.fromEntries(headers.filter((h) => new RegExp(`^${h.source}$`).test(path)).flatMap((h) => h.headers.map((x) => [x.key, x.value])))
  const policies = (path) => headers.filter((h) => new RegExp(`^${h.source}$`).test(path)).flatMap((h) => h.headers).filter((x) => x.key === 'Content-Security-Policy')
  for (const path of ['/', '/training', '/blog/first-drone', '/assets/index-x.js', '/illustrations/fpv-drone-lesson-3d-dark.html']) {
    const h = sent(path)
    assert.equal(h['X-Content-Type-Options'], 'nosniff', path)
    assert.equal(h['X-Frame-Options'], 'SAMEORIGIN', path)
    assert.match(h['Referrer-Policy'], /strict-origin/, path)
    assert.match(h['Permissions-Policy'], /microphone=\(self\)/, path)
    assert.equal(policies(path).length, 1, `${path} has exactly one content policy`)
    assert.match(h['Content-Security-Policy'], /frame-ancestors 'self'/, path)
    assert.match(h['Content-Security-Policy'], /object-src 'none'/, path)
  }
  const scripts = sent('/')['Content-Security-Policy'].match(/script-src ([^;]*)/)[1]
  assert.ok(scripts.includes('https://static.cloudflareinsights.com'), 'the visitor counter Cloudflare adds to the live pages')
  assert.ok(!scripts.includes("'unsafe-inline'") && !scripts.includes("'unsafe-eval'"), 'pages run only our own script files')
})
