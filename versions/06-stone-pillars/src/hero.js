// The seven pillars: choosing one lifts it, and shows its question and the event that asks it.
const hero = document.querySelector('.hero')
const ask = document.querySelector('#ask')
const pillars = [...hero.querySelectorAll('.pillars button')]

function choose(button) {
  if (button.getAttribute('aria-pressed') === 'true') return
  for (const b of pillars) b.setAttribute('aria-pressed', b === button)
  hero.classList.add('chosen')
  const { question, event } = button.dataset
  ask.replaceChildren(Object.assign(document.createElement('strong'), { textContent: question }))
  // Only events that are on the page now, because the admin can unpublish any of them.
  const link = document.querySelector(`#cards a[href="/events/${event}"]`)
  if (link) ask.append(' ', Object.assign(document.createElement('a'), { href: link.href, textContent: `Answer it at ${link.textContent.trim()}` }))
}
for (const button of pillars) {
  button.addEventListener('click', () => choose(button))
  button.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') choose(button) })
}

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
if (!calm && matchMedia('(hover: hover)').matches) hero.addEventListener('pointermove', (e) => {
  hero.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3))
}, { passive: true })

// The film plays silently while it is on screen, unless the visitor has paused it.
const film = document.querySelector('#film')
const sound = document.querySelector('#sound')
let ours = false
film.addEventListener('pause', () => { if (!ours && !film.ended) film.dataset.held = '' })
film.addEventListener('play', () => { delete film.dataset.held })
sound.hidden = false
sound.addEventListener('click', () => { film.muted = false; film.currentTime = 0; film.play() })
film.addEventListener('volumechange', () => { sound.hidden = !film.muted })
new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) { if (!film.paused) { ours = true; film.pause(); setTimeout(() => { ours = false }) } }
  else if (film.muted && !calm && !navigator.connection?.saveData && !('held' in film.dataset) && !film.ended) film.play().catch(() => {})
}, { threshold: .45 }).observe(film)
