// Scroll-driven flight through the hall: 120 rendered frames drawn on a canvas.
// Frames are kept compressed; only the ones near the current position stay decoded, so memory stays small and scrolling never waits.
const COUNT = 120
const NEAR = 8 // decoded frames kept on each side
const COARSE = 8 // and every eighth frame, so a fast scroll always has something close to show
const flight = document.querySelector('.flight')
const canvas = flight.querySelector('canvas')
const caps = [...flight.querySelectorAll('.cap')]
const clamp = (x) => Math.min(1, Math.max(0, x))

// With reduced motion or data saver the page keeps its plain layout: one picture, then the captions.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) start()

function start() {
  flight.classList.add('live')
  const ctx = canvas.getContext('2d', { alpha: false })
  const tall = matchMedia('(max-aspect-ratio: 1/1)')
  let blobs = []
  let frames = new Map()
  let busy = new Set()
  let shown = 0
  let drawn = ''
  let last = 0 // time of the previous tick, 0 when the loop is asleep

  // Coarse to fine, so the whole flight works early and then gets smoother.
  async function load() {
    const mine = (blobs = new Array(COUNT))
    for (const f of frames.values()) f.close()
    frames = new Map()
    busy = new Set()
    drawn = ''
    const folder = tall.matches ? 'tall' : 'wide'
    ;[canvas.width, canvas.height] = tall.matches ? [720, 1440] : [1600, 900]
    const order = new Set()
    for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < COUNT; i += step) order.add(i)
    const queue = [...order]
    const next = async () => {
      while (queue.length && mine === blobs) {
        const i = queue.shift()
        try {
          const res = await fetch(`/flight/${folder}/${String(i + 1).padStart(3, '0')}.webp`)
          if (res.ok) mine[i] = await res.blob()
          decode()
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
      ctx.globalAlpha = at - i
      ctx.drawImage(frames.get(i + 1), 0, 0)
    }
    drawn = key
    canvas.classList.add('ready')
  }

  function tick(now) {
    const box = flight.getBoundingClientRect()
    const goal = clamp(-box.top / (box.height - innerHeight))
    shown += (goal - shown) * (1 - Math.exp((-14 * Math.min(now - last, 100)) / 1000))
    if (Math.abs(goal - shown) < 0.0003) shown = goal
    for (const cap of caps) cap.classList.toggle('on', shown >= +cap.dataset.from && shown < +cap.dataset.to)
    decode()
    draw()
    last = shown === goal ? 0 : now
    if (last) requestAnimationFrame(tick)
  }
  function wake() {
    if (last) return
    last = performance.now()
    requestAnimationFrame(tick)
  }

  load()
  wake()
  addEventListener('scroll', wake, { passive: true })
  addEventListener('resize', wake)
  tall.addEventListener('change', load)
}
