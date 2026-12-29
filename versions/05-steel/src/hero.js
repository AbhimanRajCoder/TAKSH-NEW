// Turns the steel name with the pointer by swapping ready-made frames. The still in the page is frame REST,
// so the page is complete before, or without, any of this.
const FRAMES = 25, REST = 21
const hero = document.querySelector('.launch')
const still = hero.querySelector('img')
const canvas = hero.querySelector('canvas')
const header = document.querySelector('.bar')

// The header is clear over the hero and solid once the page has moved.
new IntersectionObserver(([e]) => header.classList.toggle('over', e.intersectionRatio > .9), { threshold: .9 }).observe(hero)

const frames = []
let at = 5, target = REST, shown = 0, queued = 0

function draw() {
  queued = 0
  at += (target - at) * .09
  if (Math.abs(target - at) < .05) at = target
  const n = Math.round(at)
  const pen = canvas.getContext('2d')
  if (at === REST) { pen.clearRect(0, 0, canvas.width, canvas.height); shown = 0 } // back to the sharper still
  else if (n !== shown) { pen.drawImage(frames[n], 0, 0); shown = n }
  if (at !== target) turn(target)
}
function turn(to) {
  target = to
  queued ||= requestAnimationFrame(draw)
}
const follow = (e) => turn(1 + (FRAMES - 1) * Math.min(1, Math.max(0, e.clientX / innerWidth)))

async function start() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return
  const folder = still.currentSrc.includes('/tall/') ? 'tall' : 'wide'
  const resizeWidth = folder === 'tall' ? 540 : 1440 // the decoded frames stay in memory, so keep them small
  await Promise.all(Array.from({ length: FRAMES }, async (_, i) => {
    const response = await fetch(`/hero/${folder}/${String(i + 1).padStart(2, '0')}.webp`)
    if (!response.ok) throw new Error('frame missing')
    frames[i + 1] = await createImageBitmap(await response.blob(), { resizeWidth, resizeQuality: 'high' })
  }))
  canvas.width = frames[1].width
  canvas.height = frames[1].height
  if (scrollY < innerHeight / 2) { at = REST - 8 } else at = REST
  turn(REST)
  hero.addEventListener('pointermove', follow, { passive: true })
  hero.addEventListener('pointerdown', follow, { passive: true })
  hero.addEventListener('pointerleave', () => turn(REST))
}
const begin = () => start().catch(() => {}) // the still stays if a frame does not load
document.readyState === 'complete' ? begin() : addEventListener('load', begin, { once: true })
