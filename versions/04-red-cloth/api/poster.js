import { readPoster } from '../server/store.js'

export async function GET(request) {
  const url = new URL(request.url)
  const poster = await readPoster(url.searchParams.get('name') ?? url.pathname.split('/').pop())
  if (!poster) return new Response('Not found', { status: 404 })
  return new Response(poster.body, { headers: { 'Content-Type': poster.type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } })
}
