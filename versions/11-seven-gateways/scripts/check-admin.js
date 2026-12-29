// Runs the event pages and the admin API against a throwaway folder.
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'

for (const key of ['VERCEL', 'BLOB_STORE_ID', 'BLOB_READ_WRITE_TOKEN']) delete process.env[key]
process.env.TAKSH_DATA = mkdtempSync(`${tmpdir()}/taksh-`)
process.env.ADMIN_PASSWORD = 'only-for-this-test'
const admin = await import('../api/admin.js')
const { GET: page } = await import('../api/page.js')
const poster = await import('../api/poster.js')

let cookie = ''
const req = (path, init = {}) => new Request(`http://x${path}`, { ...init, headers: { cookie, ...init.headers } })
const act = async (action, rest) => {
  const r = await admin.POST(req('/api/admin', { method: 'POST', body: JSON.stringify({ action, ...rest }), headers: { 'content-type': 'application/json' } }))
  return { status: r.status, cookie: r.headers.get('set-cookie'), ...(await r.json()) }
}
const html = async (path) => { const r = await page(req(path)); return { status: r.status, text: await r.text() } }
const entries = async () => {
  const { status, text } = await html('/api/page?cards')
  assert.equal(status, 200)
  return text
}
const eventLinks = (markup) => Array.from(markup.matchAll(/href="\/events\/([^"]+)"/g), match => match[1])

try {
  // Signed out: nothing can be read or changed.
  assert.equal((await admin.GET(req('/api/admin'))).status, 401)
  assert.equal((await act('delete', { id: 'ventureforge' })).status, 401)
  assert.equal((await admin.PUT(req('/api/admin', { method: 'PUT', body: 'x' }))).status, 401)
  assert.equal((await act('signin', { password: 'wrong' })).status, 401)
  cookie = `taksh_admin=${Date.now() + 1e6}.forged`
  assert.equal((await admin.GET(req('/api/admin'))).status, 401)
  const signin = await act('signin', { password: process.env.ADMIN_PASSWORD })
  assert.match(signin.cookie, /HttpOnly; SameSite=Strict/)
  cookie = signin.cookie.split(';')[0]

  // Every starting event has a working page.
  const { events } = await (await admin.GET(req('/api/admin'))).json()
  for (const event of events) {
    const detail = await html(`/events/${event.slug}`)
    assert.equal(detail.status, 200)
    assert.equal(detail.text.match(/<h1/g)?.length, 1)
    assert.ok(detail.text.includes(`src="/objects/${event.slug}.webp"`))
  }

  // Home and register consume the same published list, including events without posters.
  const initial = await entries()
  assert.deepEqual(new Set(eventLinks(initial)), new Set(events.map(e => e.slug)))
  assert.equal(initial.match(/ data-featured/g)?.length, events.filter(event => event.featured).length)
  assert.equal(initial.match(/ data-registration/g)?.length, events.filter(e => e.needsRegistration).length)
  assert.match(initial, /Registration opens soon/)
  assert.doesNotMatch(initial, /Register on Unstop/)

  // Add as a draft, publish, edit, unpublish, delete, each seen on the website.
  let r = await act('save', { event: { title: 'Pitch & <b>Win</b>', summary: 'Say it "fast"', category: 'Design & build', team: '<i>Solo</i>', featured: true, rules: ['Be kind', ''], prizes: [{ amount: '₹10', title: 'First' }], schedule: [{ title: 'Round', when: '10 am' }] } })
  let mine = r.events.at(-1)
  assert.deepEqual([mine.slug, mine.published, mine.rules], ['pitch-b-win-b', false, ['Be kind']])
  const at = `/events/${mine.slug}`
  assert.equal((await html(at)).status, 404)
  assert.equal(await entries(), initial, 'drafts stay out of the event list')
  assert.equal((await html(`${at}?preview`)).status, 200)
  const kept = cookie; cookie = ''
  assert.equal((await html(`${at}?preview`)).status, 404, 'a draft needs a sign-in')
  cookie = kept
  await act('publish', { id: mine.id, published: true })
  const { text, status } = await html(at)
  assert.equal(status, 200)
  assert.ok(!text.includes('<b>Win') && text.includes('₹10') && text.includes('Be kind') && !/{{(?!origin)/.test(text))
  assert.ok((await html('/events')).text.includes(at))
  const published = await entries()
  assert.equal(eventLinks(published).at(-1), mine.slug, 'the list preserves admin order')
  for (const markup of [published, text]) assert.ok(markup.includes('src="/objects/generic.webp"'))
  assert.ok(published.includes('<h3>Pitch &#38; &#60;b&#62;Win&#60;/b&#62;</h3>') && published.includes('Design &#38; build') && published.includes('Say it &#34;fast&#34;'))
  mine = (await act('save', { event: { ...mine, title: 'stale' } }))
  assert.equal(mine.status, 409, 'an edit over a newer version is refused')
  mine = (await (await admin.GET(req('/api/admin'))).json()).events.at(-1)
  const save = (change) => act('save', { event: { ...mine, ...change } })
  assert.equal((await save({ registerUrl: 'https://unstop.com.evil.com/x' })).status, 400)
  assert.equal((await save({ registerUrl: 'javascript:alert(1)//unstop.com' })).status, 400)
  assert.equal((await save({ slug: 'ventureforge' })).status, 409)
  assert.equal((await save({ image: 'https://evil.com/a.png' })).status, 400)
  r = await save({ registerUrl: 'https://unstop.com/hackathons/pitch-1' })
  assert.equal(r.status, 200)
  assert.ok((await html(at)).text.includes('href="https://unstop.com/hackathons/pitch-1"'))
  const open = await entries()
  assert.equal(open.match(/ data-registration/g).length, initial.match(/ data-registration/g).length + 1)
  assert.match(open, /<a class="button" href="https:\/\/unstop.com\/hackathons\/pitch-1" target="_blank" rel="noopener">Register on Unstop<\/a>/)
  assert.equal((await act('move', { id: mine.id, by: -1 })).events.at(-2).id, mine.id)
  await act('publish', { id: mine.id, published: false })
  assert.ok(!(await html('/events')).text.includes(at))
  assert.equal(await entries(), initial)
  assert.ok(!(await act('delete', { id: mine.id })).events.some((e) => e.id === mine.id))

  // Posters: only real pictures, and they come back unchanged.
  const bytes = readFileSync('public/img/newton.webp')
  const put = (body) => admin.PUT(req('/api/admin', { method: 'PUT', body }))
  const { image } = await (await put(bytes)).json()
  const back = await poster.GET(req(image))
  assert.equal(back.headers.get('content-type'), 'image/webp')
  assert.ok(Buffer.from(await back.arrayBuffer()).equals(bytes))
  assert.equal((await put('<svg onload="alert(1)">')).status, 400)
  assert.equal((await poster.GET(req('/posters/..%2Fevents.json'))).status, 404)
  const update = await act('save', { event: { ...events[0], image, imageAlt: 'Pitch "poster" & details' } })
  assert.equal(update.status, 200)
  const updated = await entries()
  assert.ok(updated.includes(`src="${image}" alt="Pitch &#34;poster&#34; &#38; details"`))
  assert.ok(!updated.includes(`src="/objects/${events[0].slug}.webp"`))
  assert.ok((await html(`/events/${events[0].slug}`)).text.includes(`src="${image}"`))
  console.log('admin, event pages and posters ok')
} finally { rmSync(process.env.TAKSH_DATA, { recursive: true }) }
