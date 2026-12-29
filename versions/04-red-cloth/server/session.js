// One shared admin password, set as ADMIN_PASSWORD. Changing it signs everyone out.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { Problem } from './store.js'

const HOURS = 12
const hash = (s) => createHash('sha256').update(s).digest()
const sign = (expires) => createHmac('sha256', hash(process.env.ADMIN_PASSWORD)).update(String(expires)).digest('base64url')
const same = (a, b) => timingSafeEqual(hash(a), hash(b))
const ready = () => (process.env.ADMIN_PASSWORD ?? '').length >= 14
const cookie = (value, age) => `taksh_admin=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${process.env.VERCEL ? '; Secure' : ''}`

export function signedIn(request) {
  const [, expires, signature] = /(?:^|;\s*)taksh_admin=(\d+)\.([\w-]+)/.exec(request.headers.get('cookie') ?? '') ?? []
  return Boolean(ready() && expires && Number(expires) > Date.now() && same(signature, sign(expires)))
}

// shortcut: a wrong password only costs a second, add a Vercel Firewall rate limit on /api/admin if guessing shows up in the logs
export async function signIn(password) {
  if (!ready()) throw new Problem('Sign-in is not set up yet: set ADMIN_PASSWORD (14 characters or more) in Vercel, then redeploy.', 503)
  if (typeof password !== 'string' || !same(password, process.env.ADMIN_PASSWORD)) {
    await new Promise((done) => setTimeout(done, 1000))
    throw new Problem('That password is not right.', 401)
  }
  const expires = Date.now() + HOURS * 3600e3
  return cookie(`${expires}.${sign(expires)}`, HOURS * 3600)
}
export const signOut = () => cookie('', 0)
