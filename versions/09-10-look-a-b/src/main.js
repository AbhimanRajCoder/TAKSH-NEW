const still = matchMedia('(prefers-reduced-motion: reduce)').matches
// One film holds all seven shots: Chrome drops the whole page to 30 frames a second when two videos play at once.
const reel = document.querySelector('#reel')
if (reel && !still) {
  const views = [...document.querySelectorAll('.pillars canvas')].map((c) => c.getContext('2d', { alpha: false }))
  const draw = () => { views.forEach((v, i) => v.drawImage(reel, (i % 4) * 420, Math.floor(i / 4) * 600, 420, 600, 0, 0, 420, 600)); reel.requestVideoFrameCallback(draw) }
  reel.requestVideoFrameCallback(draw)
  new IntersectionObserver(([e]) => (e.isIntersecting ? reel.play().catch(() => {}) : reel.pause())).observe(document.querySelector('.pillars'))
}
if (!still) document.querySelectorAll('.big a').forEach((a) => { const v = a.querySelector('video'); a.addEventListener('pointerenter', () => v.play().catch(() => {})); a.addEventListener('pointerleave', () => v.pause()) })
const pillars = [...document.querySelectorAll('.pillars button')]
const raise = (b) => pillars.forEach((p) => p.setAttribute('aria-pressed', p === b))
pillars.forEach((b) => { b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && raise(b)); b.addEventListener('focus', () => raise(b)); b.addEventListener('click', () => raise(b)) })
// Look B opens with one camera move, then rests on the sharp still.
const fly = document.querySelector('.fly')
fly?.addEventListener('playing', () => fly.classList.add('on'), { once: true })
fly?.addEventListener('ended', () => fly.classList.add('done'))
