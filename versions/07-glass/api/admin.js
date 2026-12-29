// Everything the admin page does. GET lists all events, POST changes them, PUT uploads a poster.
import { randomUUID } from 'node:crypto'
import { cleanEvent } from '../server/event.js'
import { signedIn, signIn, signOut } from '../server/session.js'
import { listEvents, Problem, savePoster, updateEvents } from '../server/store.js'

const MAX_POSTER = 4 * 1024 * 1024 // Vercel stops request bodies at 4.5 MB
const send = (data, status = 200, headers = {}) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } })

const find = (events, id) => {
  const i = events.findIndex((e) => e.id === id)
  if (i < 0) throw new Problem('That event was deleted by someone else.', 404)
  return i
}

const actions = {
  save: ({ event }) => updateEvents((events) => {
    const next = { ...cleanEvent(event ?? {}), id: event.id || randomUUID(), updatedAt: new Date().toISOString() }
    if (events.some((e) => e.slug === next.slug && e.id !== next.id)) throw new Problem(`Another event already uses the page address “${next.slug}”.`, 409)
    if (!event.id) return events.push(next)
    const i = find(events, event.id)
    if (events[i].updatedAt !== event.updatedAt) throw new Problem('Someone else changed this event while you were editing. Copy your changes, then open it again.', 409)
    events[i] = next
  }),
  publish: ({ id, published }) => updateEvents((events) => {
    const i = find(events, id)
    events[i] = { ...events[i], ...cleanEvent({ ...events[i], published: published === true }), updatedAt: new Date().toISOString() }
  }),
  move: ({ id, by }) => updateEvents((events) => {
    const i = find(events, id)
    const to = i + (by < 0 ? -1 : 1)
    if (events[to]) [events[i], events[to]] = [events[to], events[i]]
  }),
  delete: ({ id }) => updateEvents((events) => void events.splice(find(events, id), 1)),
}

const guard = (handler) => async (request) => {
  try {
    return await handler(request)
  } catch (error) {
    if (error instanceof Problem) return send({ error: error.message }, error.status)
    console.error(error)
    return send({ error: 'Something went wrong on the server. Nothing was saved.' }, 500)
  }
}
const needSignIn = (request) => { if (!signedIn(request)) throw new Problem('Sign in first.', 401) }

export const GET = guard(async (request) => {
  needSignIn(request)
  return send({ events: await listEvents() })
})

export const POST = guard(async (request) => {
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new Problem('Expected JSON.', 415)
  const body = await request.json().catch(() => null)
  if (body?.action === 'signin') return send({ ok: true }, 200, { 'Set-Cookie': await signIn(body.password) })
  if (body?.action === 'signout') return send({ ok: true }, 200, { 'Set-Cookie': signOut() })
  needSignIn(request)
  if (!Object.hasOwn(actions, body?.action ?? '')) throw new Problem('Unknown action.')
  await actions[body.action](body)
  return send({ events: await listEvents() })
})

export const PUT = guard(async (request) => {
  needSignIn(request)
  const bytes = new Uint8Array(await request.arrayBuffer())
  if (bytes.length > MAX_POSTER) throw new Problem('That picture is too large. Use one under 4 MB.', 413)
  return send({ image: await savePoster(bytes) })
})
