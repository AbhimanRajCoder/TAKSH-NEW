const motion = matchMedia('(prefers-reduced-motion: reduce)')
const connection = navigator.connection
const stillOnly = () => motion.matches || connection?.saveData

// The film plays silently while it is on screen, unless the visitor has paused it.
const film = document.querySelector('#film')
const sound = document.querySelector('#sound')
let autoPaused = false
film.addEventListener('pause', () => {
  if (!autoPaused && !film.ended) film.dataset.held = ''
  autoPaused = false
})
film.addEventListener('play', () => { delete film.dataset.held })
sound.hidden = false
sound.addEventListener('click', () => {
  film.muted = false
  film.currentTime = 0
  film.play().catch(() => { film.muted = true })
})
film.addEventListener('volumechange', () => { sound.hidden = !film.muted })
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting && !film.paused) {
    autoPaused = true
    film.pause()
  } else if (entry.intersectionRatio >= .45 && film.muted && !stillOnly() && !('held' in film.dataset) && !film.ended) {
    film.play().catch(() => {})
  }
}, { threshold: [0, .45] }).observe(film)

const scene = document.querySelector('.scene')
const still = scene.querySelector('img')
const canvas = scene.querySelector('canvas')
const selector = document.querySelector('.selector')
const question = document.querySelector('#ask')
const pillars = [...selector.querySelectorAll('button')]
const portrait = matchMedia(scene.querySelector('source').media)
const phone = matchMedia('(max-width: 700px), (pointer: coarse) and (max-height: 500px)')
const count = 49
const step = 7
const wrap = value => ((value % count) + count) % count
const distance = (from, to) => wrap(to - from + count / 2) - count / 2
let turn
let introduced = false

function select(index) {
  const button = pillars[index]
  if (button.getAttribute('aria-pressed') === 'true') return
  for (const pillar of pillars) pillar.setAttribute('aria-pressed', pillar === button)
  question.textContent = button.dataset.question
}

for (const [index, button] of pillars.entries()) {
  button.addEventListener('click', () => {
    select(index)
    turn?.choose(index * step)
  })
}
selector.hidden = false

function turntable(context) {
  const controller = new AbortController()
  const { signal } = controller
  const tall = portrait.matches
  const mobile = phone.matches
  // The seven frames where the object comes to rest stay sharp. The ones between are smaller, to save memory.
  const full = tall ? 900 : 1600
  const passing = mobile ? (tall ? 540 : 800) : (tall ? 675 : 1000)
  const ratio = tall ? 4 / 3 : 5 / 8
  canvas.width = full
  canvas.height = full * ratio
  const frames = new Map([[0, still]])
  const pending = new Set()
  const loading = new Set()
  for (let index = 1; index < count; index++) {
    if (!mobile || index % 2 === 0) pending.add(index)
  }
  let current = 0
  let target = 0
  let shown = 0
  let animation = 0
  let lastTime = 0
  let pointer = null
  let lastX = 0
  let settle
  let intro = 0

  function show(index) {
    if (shown === index) return
    shown = index
    canvas.hidden = index === 0
    if (index !== 0) context.drawImage(frames.get(index), 0, 0, canvas.width, canvas.height)
  }

  const nearest = value => {
    const index = wrap(Math.round(value))
    return frames.has(index) ? index : wrap(2 * Math.round(value / 2))
  }

  function draw(time) {
    animation = 0
    const elapsed = Math.min(32, time - lastTime)
    lastTime = time
    if (intro) {
      intro = Math.min(1, intro + elapsed / 5200)
      const angle = wrap(count * intro * intro * (3 - 2 * intro))
      if (intro === 1) intro = 0
      show(current = nearest(angle))
      animation = intro ? requestAnimationFrame(draw) : 0
      return
    }
    const delta = distance(current, target)
    const amount = Math.min(1, Math.abs(delta) * (1 - Math.exp(-elapsed / 85)))
    const next = Math.abs(delta) < .06 ? target : wrap(current + Math.sign(delta) * amount)
    let index = wrap(Math.round(next))
    if (mobile && index % 2 && !frames.has(index)) {
      if (index === target) return
      index = wrap(2 * Math.round(next / 2))
    }
    if (!frames.has(index)) return
    current = next
    show(index)
    if (current !== target) animation = requestAnimationFrame(draw)
  }

  function move(value) {
    intro = 0
    target = wrap(value)
    if (!animation && current !== target) animation = requestAnimationFrame(draw)
  }

  async function load() {
    while (!signal.aborted && pending.size) {
      const direction = Math.sign(distance(current, target)) || 1
      const priority = current + direction
      let index
      for (const candidate of pending) {
        if (index === undefined || Math.abs(distance(priority, candidate)) < Math.abs(distance(priority, index))) index = candidate
      }
      pending.delete(index)
      loading.add(index)
      try {
        const file = String(index + 1).padStart(2, '0')
        const response = await fetch(`/turn/${tall ? 'tall' : 'wide'}/${file}.webp`, { signal, priority: 'low' })
        if (!response.ok) throw Error()
        const bitmap = await createImageBitmap(await response.blob(), (width => ({ resizeWidth: width, resizeHeight: width * ratio, resizeQuality: 'high' }))(index % step ? passing : full))
        if (signal.aborted) return bitmap.close()
        frames.set(index, bitmap)
        if (!animation && current !== target) animation = requestAnimationFrame(draw)
      } catch {
        if (!signal.aborted) stop()
        return
      } finally {
        loading.delete(index)
        // One slow turn when everything is ready, so it is clear that the object can be turned.
        if (!signal.aborted && !pending.size && !loading.size && !introduced && !current && !target && scrollY < innerHeight / 3) {
          introduced = true
          intro = .0001
          lastTime = performance.now()
          animation = requestAnimationFrame(draw)
        }
      }
    }
  }

  function choose(value) {
    clearTimeout(settle)
    move(value)
    if (!frames.has(value) && !loading.has(value)) pending.add(value)
    while (!signal.aborted && pending.size && loading.size < 2) load()
  }

  function snap() {
    const value = wrap(Math.round(target / step) * step)
    select(value / step)
    choose(value)
  }

  function stop() {
    controller.abort()
    clearTimeout(settle)
    cancelAnimationFrame(animation)
    for (const frame of frames.values()) frame.close?.()
    canvas.hidden = true
    scene.classList.remove('interactive')
    turn = null
  }

  scene.classList.add('interactive')
  scene.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    clearTimeout(settle)
    pointer = event.pointerId
    lastX = event.clientX
    scene.setPointerCapture(pointer)
  }, { signal })
  scene.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer) return
    move(target + (event.clientX - lastX) * count / Math.max(360, scene.clientWidth * .7))
    lastX = event.clientX
  }, { signal })
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) scene.addEventListener(type, event => {
    if (event.pointerId !== pointer) return
    pointer = null
    snap()
  }, { signal })

  const scrollAngle = () => Math.min(1, Math.max(0, scrollY / (innerHeight * .36))) * step
  let previous = scrollAngle()
  window.addEventListener('scroll', () => {
    const angle = scrollAngle()
    const delta = angle - previous
    previous = angle
    if (!delta || pointer !== null) return
    move(target + delta)
    clearTimeout(settle)
    settle = setTimeout(snap, 180)
  }, { passive: true, signal })

  choose(pillars.findIndex(button => button.getAttribute('aria-pressed') === 'true') * step)
  return { choose, stop }
}

function setup() {
  turn?.stop()
  if (!still.complete || document.readyState !== 'complete') return
  if (!still.naturalWidth || stillOnly() || !window.createImageBitmap) return
  const context = canvas.getContext('2d', { alpha: false })
  if (context) turn = turntable(context)
}

still.addEventListener('error', setup)
still.addEventListener('load', setup)
for (const preference of [motion, portrait, phone]) preference.addEventListener('change', setup)
let savingData = connection?.saveData
connection?.addEventListener('change', () => {
  if (savingData === connection.saveData) return
  savingData = connection.saveData
  setup()
})
if (document.readyState === 'complete') setup()
else window.addEventListener('load', setup, { once: true })
