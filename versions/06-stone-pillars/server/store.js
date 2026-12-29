// Events and posters live in one private Vercel Blob store. Without one, development uses the .data folder.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { get, put, BlobPreconditionFailedError } from '@vercel/blob'
import seed from './seed.js'

const FILE = 'events.json'
const hasBlob = () => Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN)
const local = (name) => `${process.env.TAKSH_DATA || '.data'}/${name}`

// An error whose message is meant for the person using the admin page.
export class Problem extends Error {
  constructor(message, status = 400) { super(message); this.status = status }
}

async function read() {
  if (!hasBlob()) return { events: existsSync(local(FILE)) ? JSON.parse(readFileSync(local(FILE), 'utf8')) : structuredClone(seed) }
  const found = await get(FILE, { access: 'private', useCache: false })
  if (!found) return { events: structuredClone(seed) }
  return { events: await new Response(found.stream).json(), etag: found.blob.etag }
}

export const listEvents = async () => (await read()).events

// Applies change() to the newest list. If someone saved in between, it starts again from their version.
export async function updateEvents(change) {
  needStore()
  for (let attempt = 0; attempt < 4; attempt++) {
    const { events, etag } = await read()
    const result = change(events)
    const body = JSON.stringify(events, null, 1)
    if (!hasBlob()) {
      mkdirSync(local(''), { recursive: true })
      writeFileSync(local(FILE), body)
      return result
    }
    try {
      await put(FILE, body, { access: 'private', contentType: 'application/json', ...(etag ? { ifMatch: etag } : { allowOverwrite: false }) })
      return result
    } catch (error) {
      const raced = error instanceof BlobPreconditionFailedError || (!etag && /already exists/i.test(error.message))
      if (!raced) throw error
    }
  }
  throw new Problem('Someone else is saving at the same moment. Try again.', 409)
}

const TYPES = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' }

// The type comes from the file's first bytes, not from what the browser claims.
export async function savePoster(bytes) {
  needStore()
  const head = Buffer.from(bytes.subarray(0, 12)).toString('latin1')
  const ext = head.startsWith('RIFF') && head.endsWith('WEBP') ? 'webp' : head.startsWith('\xff\xd8\xff') ? 'jpg' : head.startsWith('\x89PNG') ? 'png' : null
  if (!ext) throw new Problem('The poster must be a JPG, PNG or WebP picture.')
  const name = `${randomUUID()}.${ext}`
  if (hasBlob()) await put(`posters/${name}`, Buffer.from(bytes), { access: 'private', contentType: TYPES[ext] })
  else {
    mkdirSync(local('posters'), { recursive: true })
    writeFileSync(local(`posters/${name}`), bytes)
  }
  return `/posters/${name}`
}

export async function readPoster(name) {
  const ext = /^[\da-f-]{36}\.(webp|jpg|png)$/.exec(name)?.[1]
  if (!ext) return null
  if (hasBlob()) {
    const found = await get(`posters/${name}`, { access: 'private' })
    return found && { body: found.stream, type: TYPES[ext] }
  }
  return existsSync(local(`posters/${name}`)) ? { body: readFileSync(local(`posters/${name}`)), type: TYPES[ext] } : null
}

function needStore() {
  if (process.env.VERCEL && !hasBlob()) throw new Problem('Saving is not set up yet: connect a private Blob store to this project in Vercel, then redeploy.', 503)
}
