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
for (const size of ['wide', 'tall']) assert.equal(readdirSync(`dist/hero/${size}`).length, 25, `${size} hero frames`)

// New events without a poster still need an illustration.
const entries = cards([...seed, { title: 'New', slug: 'unknown' }])
for (const [, src] of entries.matchAll(/src="(\/img\/events\/[^"]+)"/g)) {
  assert.ok(readFileSync('dist' + src).length <= 25 * 1024, src + ' exceeds 25 KiB')
}
assert.ok(entries.includes('/img/events/generic.webp'))
console.log(`${pages.length} pages, ${links} internal links and event images and hero frames ok`)
