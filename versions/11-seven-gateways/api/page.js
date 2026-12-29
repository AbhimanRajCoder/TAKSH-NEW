// The Events page, one page per event, and the home page's event cards.
import { readFileSync } from 'node:fs'
import site from '../site.config.js'
import { cards, eventPage, eventsPage, messagePage } from '../server/render.js'
import { signedIn } from '../server/session.js'
import { listEvents } from '../server/store.js'

const when = [site.dates, site.month].filter(Boolean).join(' ')
// A saved change shows within ten seconds. If storage is down, visitors keep the last good page.
const LIVE = 'public, max-age=0, s-maxage=10, stale-if-error=86400'

export async function render(request, shell) {
  const url = new URL(request.url)
  const send = (body, status = 200, cache = LIVE) => new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': cache } })
  try {
    const all = await listEvents()
    const events = all.filter((e) => e.published)
    if (url.searchParams.has('cards')) return send(cards(events))
    const slug = url.searchParams.get('slug') ?? /^\/events\/([^/]+)\/?$/.exec(url.pathname)?.[1]
    if (!slug) return send(eventsPage(shell(), events, when))
    const preview = url.searchParams.has('preview') && signedIn(request)
    const event = (preview ? all : events).find((e) => e.slug === slug)
    if (!event) return send(messagePage(shell(), 'This event is not here', 'It may have moved, or it has not been announced yet.'), 404)
    return send(eventPage(shell(), event, events.filter((e) => e !== event)), 200, url.searchParams.has('preview') ? 'private, no-store' : LIVE)
  } catch (error) {
    console.error(error)
    return send(url.searchParams.has('cards') ? '' : messagePage(shell(), 'Events could not load', 'Please try again in a minute.'), 503, 'no-store')
  }
}

export const GET = (request) => render(request, () => readFileSync(new URL('../build/shell.html', import.meta.url), 'utf8'))
