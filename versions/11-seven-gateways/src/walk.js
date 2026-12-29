// The walk through the seven portals: 120 rendered frames drawn on a canvas as the page scrolls.
// Frames stay compressed; only those near the current position are decoded, so memory stays small and scrolling never waits.
const COUNT = 120
const NEAR = 8 // decoded frames kept on each side
const COARSE = 8 // and every eighth frame, so a fast scroll always has something close to show
const HOLD = .84 // the walk ends here; the rest of the scroll stays in front of the film
const walk = document.querySelector('.walk')
const canvas = walk.querySelector('canvas')
const film = walk.querySelector('video')
const sound = walk.querySelector('.sound')
const pillars = [...walk.querySelectorAll('.pillars li')]
const tall = matchMedia('(max-aspect-ratio: 1/1)')
const clamp = (x) => Math.min(1, Math.max(0, x))

// Where the camera stands, in metres from the first portal. The same path as pose() in blender/portals.py.
const place = (k) => {
  const [from, to] = tall.matches ? [-27, 39.2] : [-21, 46.8]
  return from + (to - from) * (k * k * (3 - 2 * k) * .55 + k * .45)
}
// Which pillar is ahead: -1 outside, 0 to 6 for the pillars, 7 in front of the screen.
const start = () => (tall.matches ? 20 : 15) // metres outside, where the first question appears
const ahead = (k) => Math.min(7, Math.max(-1, Math.floor((place(k) + start()) / 7.5)))

const playSound = () => {
  film.muted = false
  film.currentTime = 0
  film.controls = true
  film.play().catch(() => {})
  sound.hidden = true
}
sound.addEventListener('click', playSound)

// With reduced motion or data saver the page keeps its plain layout: one picture, the seven questions, then the film.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) begin()
else film.controls = true

function begin() {
  walk.classList.add('live')
  const ctx = canvas.getContext('2d', { alpha: false })
  let blobs = []
  let frames = new Map()
  let busy = new Set()
  let shown = 0
  let state
  let drawn = ''
  let last = 0 // time of the previous tick, 0 when the loop is asleep

  // Coarse to fine, so the whole walk works early and then gets smoother.
  async function load() {
    const mine = (blobs = new Array(COUNT))
    for (const f of frames.values()) f.close()
    frames = new Map()
    busy = new Set()
    drawn = ''
    const folder = tall.matches ? 'tall' : 'wide'
    ;[canvas.width, canvas.height] = tall.matches ? [900, 1800] : [1920, 1080]
    const order = new Set()
    for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < COUNT; i += step) order.add(i)
    const queue = [...order]
    const next = async () => {
      while (queue.length && mine === blobs) {
        const i = queue.shift()
        try {
          const res = await fetch(`/walk/${folder}/${String(i + 1).padStart(3, '0')}.webp`)
          if (res.ok) mine[i] = await res.blob()
          if (mine === blobs) decode()
        } catch {
          // A missing frame is skipped; its neighbour is drawn instead.
        }
      }
    }
    await Promise.all(Array.from({ length: 6 }, next))
  }

  function decode() {
    const at = Math.floor(shown * (COUNT - 1))
    const want = [at, at + 1]
    for (let d = 1; d <= NEAR; d++) want.push(at + 1 + d, at - d)
    for (let i = 0; i < COUNT; i += COARSE) want.push(i)
    for (const [i, f] of frames)
      if (!want.includes(i)) {
        f.close()
        frames.delete(i)
      }
    for (const i of want) {
      if (busy.size >= 4) return
      if (!blobs[i] || frames.has(i) || busy.has(i)) continue
      const [mine, own] = [blobs, busy]
      own.add(i)
      createImageBitmap(mine[i])
        .then((f) => (mine === blobs ? frames.set(i, f) : f.close()))
        .catch(() => delete mine[i])
        .finally(() => {
          own.delete(i)
          if (mine === blobs) {
            decode()
            wake()
          }
        })
    }
  }

  function nearest(i) {
    for (let d = 0; d < COUNT; d++) {
      const f = frames.get(i - d) ?? frames.get(i + d)
      if (f) return f
    }
  }

  function draw() {
    const at = shown * (COUNT - 1)
    const i = Math.floor(at)
    const pair = frames.has(i) && frames.has(i + 1)
    const a = nearest(i)
    const key = `${at.toFixed(2)} ${pair}`
    if (!a || (pair && key === drawn)) return
    ctx.globalAlpha = 1
    ctx.drawImage(a, 0, 0)
    if (pair) {
      ctx.globalAlpha = clamp((at - i - .3) / .4) // a short blend, so two frames are rarely seen together
      ctx.drawImage(frames.get(i + 1), 0, 0)
    }
    drawn = key
    canvas.classList.add('ready')
  }

  function label() {
    const now = ahead(shown)
    if (now === state) return
    state = now
    walk.dataset.at = now < 0 ? 'outside' : now > 6 ? 'film' : 'pillar'
    pillars.forEach((li, i) => {
      li.classList.toggle('on', i === now)
      li.firstElementChild.toggleAttribute('aria-current', i === now)
    })
  }

  // The film runs only while its screen fills the view.
  function screen() {
    const box = walk.getBoundingClientRect()
    const on = shown > .985 && box.bottom > innerHeight * .45
    if (on === walk.classList.contains('playing')) return
    walk.classList.toggle('playing', on)
    if (on) film.play().catch(() => {})
    else film.pause()
  }

  function tick(now) {
    const box = walk.getBoundingClientRect()
    const goal = Math.round(clamp(-box.top / (box.height - innerHeight) / HOLD) * (COUNT - 1)) / (COUNT - 1) // always rests on a whole frame
    shown += (goal - shown) * (1 - Math.exp((-14 * Math.min(now - last, 100)) / 1000))
    if (Math.abs(goal - shown) < .0003) shown = goal
    label()
    decode()
    draw()
    screen()
    last = shown === goal ? 0 : now
    if (last) requestAnimationFrame(tick)
  }
  function wake() {
    if (last) return
    last = performance.now()
    requestAnimationFrame(tick)
  }

  pillars.forEach((li, i) => li.firstElementChild.addEventListener('click', () => {
    let k = 0
    while (k < 1 && place(k) < (i + .55) * 7.5 - start()) k += .002
    scrollTo({ top: walk.offsetTop + k * HOLD * (walk.offsetHeight - innerHeight), behavior: 'smooth' })
  }))
  film.addEventListener('volumechange', () => { sound.hidden = !film.muted })

  load()
  wake()
  addEventListener('scroll', wake, { passive: true })
  addEventListener('resize', wake)
  tall.addEventListener('change', load)
}
