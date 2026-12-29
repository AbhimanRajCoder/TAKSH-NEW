// Checks and tidies an event sent from the admin page. Anything not listed here is dropped.
import { Problem } from './store.js'

const text = (value, max, label) => {
  const s = typeof value === 'string' ? value.replaceAll('\r\n', '\n').trim() : ''
  if (s.length > max) throw new Problem(`${label} is too long. Keep it under ${max} characters.`)
  return s
}
const rows = (value, fields, label) => {
  const list = Array.isArray(value) ? value : []
  if (list.length > 40) throw new Problem(`${label} can have at most 40 entries.`)
  return list.map((row) => Object.fromEntries(Object.entries(fields).map(([key, max]) => [key, text(row?.[key], max, label)]))).filter((row) => Object.values(row).some(Boolean))
}
const size = (n) => (Number.isInteger(n) && n > 0 && n < 10000 ? n : 900)

export const slugify = (s) => s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)

export function cleanEvent(input) {
  const title = text(input.title, 80, 'The name')
  if (!title) throw new Problem('Give the event a name.')
  const slug = slugify(text(input.slug, 80, 'The page address') || title)
  if (!slug) throw new Problem('Give the event a page address in English letters or numbers.')
  const registerUrl = text(input.registerUrl, 500, 'The Unstop link')
  if (registerUrl) {
    const url = URL.canParse(registerUrl) ? new URL(registerUrl) : null
    if (url?.protocol !== 'https:' || !/(^|\.)unstop\.com$/.test(url.hostname)) throw new Problem('The registration link must be an Unstop link, starting with https://unstop.com/')
  }
  const image = text(input.image, 200, 'The poster')
  if (image && !/^\/(img|posters)\/[\w-]+\.\w+$/.test(image)) throw new Problem('Upload the poster again.')
  const event = {
    slug, title, registerUrl, image,
    category: text(input.category, 60, 'The type'),
    tagline: text(input.tagline, 120, 'The tagline'),
    summary: text(input.summary, 240, 'The short description'),
    description: text(input.description, 6000, 'The full description'),
    team: text(input.team, 80, 'Who can enter'),
    date: text(input.date, 120, 'The date and time'),
    venue: text(input.venue, 120, 'The venue'),
    deadline: text(input.deadline, 120, 'The deadline'),
    contact: text(input.contact, 200, 'The contact'),
    imageAlt: text(input.imageAlt, 200, 'The poster description'),
    imageW: size(input.imageW), imageH: size(input.imageH),
    schedule: rows(input.schedule, { title: 120, when: 120, text: 600 }, 'The schedule'),
    prizes: rows(input.prizes, { title: 120, amount: 80, text: 300 }, 'Prizes'),
    rules: (Array.isArray(input.rules) ? input.rules : []).slice(0, 60).map((r) => text(r, 500, 'A rule')).filter(Boolean),
    needsRegistration: input.needsRegistration === true || Boolean(registerUrl),
    featured: input.featured === true,
    published: input.published === true,
  }
  if (event.published && !event.summary) throw new Problem('Add a short description before publishing.')
  return event
}
