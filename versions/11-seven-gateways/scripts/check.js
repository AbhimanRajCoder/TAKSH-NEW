// Fails if any page in dist links to a page or file that does not exist, or has an unfilled placeholder.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { cards } from '../server/render.js'
import seed from '../server/seed.js'

const pages = readdirSync('dist').filter((f) => f.endsWith('.html'))
assert.equal(pages.length, 6)
const required = new Set(['/film/poster.webp', '/film/taksh.webm', '/film/taksh.mp4'])
for (const size of ['wide', 'tall']) {
  for (let frame = 1; frame <= 120; frame++) required.add(`/walk/${size}/${String(frame).padStart(3, '0')}.webp`)
}
const objects = ['ventureforge', 'brandstorm', 'investors-arena', 'startup-dealroom', 'emerging-ventures', 'mentor-hours', 'boardroom-challenge', 'founder-session', 'dalaal-street', 'concert', 'generic', 'taksh']
for (const slug of objects) required.add(`/objects/${slug}.webp`)
let links = 0
for (const page of pages) {
  const html = readFileSync(`dist/${page}`, 'utf8')
  assert.ok(!/{{|undefined|<!-- (head|header|footer) -->/.test(html), `${page} has an unfilled placeholder`)
  assert.equal(html.match(/<h1/g)?.length, 1, `${page} needs exactly one h1`)
  const urls = [...html.matchAll(/(?:href|src|srcset|poster)="(\/[^"#?]*)/g)].flatMap(([, value]) => value.split(',').map((part) => part.trim().split(' ')[0])) // a srcset lists several
  for (const url of urls) {
    if (url === '/events') continue // made on request, checked by check-admin.js
    const path = `dist${url === '/' ? '/index' : url}`
    if (!required.has(url)) assert.ok(existsSync(path) || existsSync(`${path}.html`), `${page} links to missing ${url}`)
    links++
  }
}

const home = readFileSync('dist/index.html', 'utf8')
const story = readFileSync('dist/story.html', 'utf8')
const questions = Array.from(home.matchAll(/<button type="button">([^<]+)<\/button><p>([^<]+\?)<\/p>/g), match => match.slice(1))
assert.equal(questions.length, 7)
assert.deepEqual(questions, Array.from(story.matchAll(/<h3>([^<]+)<\/h3><p>([^<]+\?)<\/p>/g), match => match.slice(1)))
for (const size of ['wide', 'tall']) assert.ok(home.includes(`/walk/${size}/001.webp`))
for (const event of seed) assert.ok(cards([event]).includes(`src="/objects/${event.slug}.webp"`))
const missing = [...required].filter(url => !existsSync(`dist${url}`))
if (missing.length) {
  console.error(`Missing ${missing.length} required assets:\n${missing.join('\n')}`)
  process.exitCode = 1
} else console.log(`${pages.length} pages, ${links} internal links; the walk and event pictures ok`)
