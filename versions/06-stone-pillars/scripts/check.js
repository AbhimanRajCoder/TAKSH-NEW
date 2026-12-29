// Fails if any page in dist links to a page or file that does not exist, or has an unfilled placeholder.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { cards } from '../server/render.js'
import seed from '../server/seed.js'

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

// The hero shows all seven pillars at both sizes, and each names an event that exists at the start.
const home = readFileSync('dist/index.html', 'utf8')
assert.equal(home.match(/data-question="[^"]+\?"/g)?.length, 7)
for (const [, slug] of home.matchAll(/data-event="([^"]+)"/g)) assert.ok(seed.some((e) => e.slug === slug), `a pillar names the missing event ${slug}`)
for (const size of ['wide', 'tall']) {
  const bytes = readdirSync(`dist/hero/${size}`).reduce((sum, f) => sum + readFileSync(`dist/hero/${size}/${f}`).length, 0)
  assert.equal(readdirSync(`dist/hero/${size}`).length, 9)
  assert.ok(bytes < 900 * 1024, `${size} hero is ${bytes >> 10} KB`)
}
for (const [, src] of cards(seed).matchAll(/src="([^"]+)"/g)) assert.ok(existsSync(`dist${src}`), `missing ${src}`)
console.log(`${pages.length} pages, ${links} internal links; hero and event pictures ok`)
