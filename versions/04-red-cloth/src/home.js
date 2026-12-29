import './cards.js'
import { punches } from './punches.js'
import { silverSurface, imprint } from './silver.js'

const storageKey = 'taksh:strikes:1'
const cards = document.querySelector('#cards')
const impressions = document.querySelector('#impressions')
const status = document.querySelector('#strike-status')
const tally = document.querySelector('#tally')
const save = document.querySelector('#save')
const piece = document.querySelector('#keepsake')
const mirror = document.querySelector('.finished img')
const date = document.querySelector('.summit-date').textContent.trim()

function restore() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || '[]').filter(hit =>
      Number.isInteger(hit.id) && punches[hit.id] && Number.isFinite(hit.x) && Number.isFinite(hit.y) &&
      hit.x >= .06 && hit.x <= .94 && hit.y >= .2 && hit.y <= .74 && typeof hit.slug === 'string')
  } catch {
    return []
  }
}

const strikes = restore()
const addDent = silverSurface(document.querySelector('.ingot'), strikes, strike)
// Open areas of the engraved face, used when there is no pointer position.
const spaces = [
  [.50, .725], [.704, .29], [.231, .32], [.13, .70], [.87, .69], [.32, .72],
  [.592, .262], [.411, .231], [.823, .311], [.075, .213], [.923, .215], [.64, .706],
]
let pieceVisible = false
let revision = 0
let rendered = -1

function strike(x, y, eventButton) {
  const count = strikes.length
  const id = eventButton ? Number(eventButton.dataset.punch) : count % (punches.length - 1)
  const slug = eventButton ? eventButton.dataset.slug : ''
  const [autoX, autoY] = spaces[count % spaces.length]
  const hit = {
    x: Math.max(.06, Math.min(.94, x ?? autoX)),
    y: Math.max(.2, Math.min(.74, y ?? autoY)),
    id, slug,
  }
  strikes.push(hit)
  try { localStorage.setItem(storageKey, JSON.stringify(strikes)) } catch { /* Storage is optional. */ }
  addDent(hit)
  revision++
  refresh()
  status.textContent = `Strike ${strikes.length} added to your silver.`
}

function refresh() {
  const chosen = new Set(strikes.filter(hit => hit.slug).map(hit => hit.slug))
  for (const button of cards.querySelectorAll('[data-punch]')) {
    const struck = chosen.has(button.dataset.slug)
    button.setAttribute('aria-pressed', String(struck))
    button.setAttribute('aria-disabled', String(struck))
    const action = struck ? 'Struck' : 'Strike'
    button.firstElementChild.textContent = action
    button.setAttribute('aria-label', action + ' ' + button.parentElement.querySelector('h3').textContent)
  }
  const total = strikes.length
  impressions.replaceChildren()
  for (const { id } of strikes.slice(-12)) {
    const symbol = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    symbol.setAttribute('viewBox', '0 0 48 48')
    const path = document.createElementNS(symbol.namespaceURI, 'path')
    path.setAttribute('d', punches[id].path)
    path.setAttribute('fill', 'currentColor')
    path.setAttribute('fill-rule', 'evenodd')
    symbol.append(path)
    impressions.append(symbol)
  }
  const count = total === 1 ? '1 strike' : `${total} strikes`
  tally.textContent = total ? `${count} on your piece. Take it with you.` : 'Give your piece its first strike.'
  save.textContent = total ? 'Save silver' : 'Strike the silver'
  piece.setAttribute('aria-label', `Your TAKSH silver with ${count}`)
  if (pieceVisible) renderPiece().catch(pieceError)
}

cards.addEventListener('cardsready', refresh)
cards.addEventListener('click', event => {
  const button = event.target.closest('button[data-punch]')
  if (button && button.getAttribute('aria-disabled') !== 'true') strike(undefined, undefined, button)
})
document.querySelector('.cue').addEventListener('click', () => strike())
refresh()

// The visible keepsake and the download are the same high-resolution canvas.
const ctx = piece.getContext('2d')
function engrave(text, y, font) {
  ctx.font = font
  ctx.textAlign = 'center'
  ctx.fillStyle = '#ffffffdf'
  ctx.fillText(text, 621, y + 3)
  const reflection = ctx.createLinearGradient(200, y - 80, 1030, y + 80)
  for (const [stop, color] of [[0, '#29303a'], [.26, '#777d88'], [.43, '#292f38'], [.72, '#626875'], [1, '#20242e']]) {
    reflection.addColorStop(stop, color)
  }
  ctx.fillStyle = reflection
  ctx.fillText(text, 620, y)
}

async function renderPiece() {
  if (rendered === revision) return
  await Promise.all([
    mirror.decode(),
    document.fonts.load('900 164px "Cinzel Decorative"', 'TAKSH').catch(() => {}),
    document.fonts.load('550 38px "Anek Latin Variable"', date).catch(() => {}),
  ])
  if (rendered === revision) return
  ctx.clearRect(0, 0, piece.width, piece.height)
  ctx.drawImage(mirror, 0, 0, piece.width, piece.height)
  const n = strikes.length
  engrave('TAKSH', n ? 215 : 315, '900 164px "Cinzel Decorative"')
  engrave(date + '   /   Pune', n ? 488 : 425, '550 38px "Anek Latin Variable"')
  const rows = Math.max(1, Math.ceil(Math.sqrt(n / 7)))
  const cols = Math.ceil(n / rows)
  const step = Math.min(1010 / cols, 166 / rows)
  strikes.forEach(({ id }, i) => {
    const row = Math.floor(i / cols)
    const rowLength = Math.min(cols, n - row * cols)
    const x = 620 + (i % cols - (rowLength - 1) / 2) * step
    const y = 360 + (row - (rows - 1) / 2) * step
    imprint(ctx, id, x, y, step * .73)
  })
  rendered = revision
}

function pieceError() {
  tally.textContent = 'Your silver could not load. Try again to save it.'
}

new IntersectionObserver(([entry]) => {
  pieceVisible = entry.isIntersecting
  if (pieceVisible) renderPiece().catch(pieceError)
}, { rootMargin: '240px' }).observe(piece)

save.addEventListener('click', async () => {
  if (!strikes.length) return strike()
  try { await renderPiece() } catch { return pieceError() }
  piece.toBlob(blob => {
    if (!blob) return pieceError()
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'TAKSH-silver.png'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  })
})
