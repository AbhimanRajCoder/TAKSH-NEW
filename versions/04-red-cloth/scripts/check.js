// Fails if any page in dist links to a page or file that does not exist, or has an unfilled placeholder.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { cards } from '../server/render.js'
import { punches } from '../src/punches.js'

const pages = readdirSync('dist').filter((f) => f.endsWith('.html'))
assert.equal(pages.length, 6)
let links = 0
for (const page of pages) {
  const html = readFileSync(`dist/${page}`, 'utf8')
  assert.ok(!/{{|undefined|<!-- (head|header|footer) -->/.test(html), `${page} has an unfilled placeholder`)
  assert.equal(html.match(/<h1/g)?.length, 1, `${page} needs exactly one h1`)
  for (const [, url] of html.matchAll(/(?:href|src|srcset)="(\/[^"#?]*)|url\((\/[^)]+)\)/g).map((m) => [0, m[1] ?? m[2]])) {
    if (url === '/events') continue // made on request, checked by check-admin.js
    const path = `dist${url === '/' ? '/index' : url}`
    assert.ok(existsSync(path) || existsSync(`${path}.html`), `${page} links to missing ${url}`)
    links++
  }
}

// New events need a safe, usable home-page entry before they have artwork.
const custom = { title: 'Pitch & <b>Win</b>', summary: '<script>bad()</script>', slug: 'new-event' }
const html = cards([custom])
assert.match(html, /^<li><a href="\/events\/new-event">/)
assert.ok(html.includes(punches.find(p => !p.slug).path))
assert.ok(!html.includes('<b>') && !html.includes('<script>'))
const events = Array.from({ length: 12 }, (_, i) => ({ ...custom, slug: 'event-' + i }))
assert.equal(cards(events).match(/<li>/g).length, 12)
for (const { slug, path } of punches.filter(p => p.slug)) {
  assert.ok(cards([{ ...custom, slug }]).includes(path), `Missing punch for ${slug}`)
}
console.log(`${pages.length} pages, ${links} internal links and event punches ok`)
