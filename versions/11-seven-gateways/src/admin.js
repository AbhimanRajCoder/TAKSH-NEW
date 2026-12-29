const $ = (selector, root = document) => root.querySelector(selector)
const form = $('#edit')
const ROWS = {
  schedule: { title: 'Title', when: 'When', text: 'Details' },
  prizes: { amount: 'Prize', title: 'Who gets it', text: 'Details' },
}
let events = []
let current = null // the event being edited
let clean = '' // the form as it was opened, to notice unsaved changes

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}
const say = (message) => { $('#status').textContent = message }

async function call(method, body, type = 'application/json') {
  const response = await fetch('/api/admin', { method, body, headers: body ? { 'Content-Type': type } : {} }).catch(() => { throw new Error('No connection. Nothing was saved.') })
  const data = await response.json().catch(() => ({}))
  if (response.ok) return data
  throw Object.assign(new Error(data.error ?? 'Something went wrong. Nothing was saved.'), { status: response.status })
}
const act = (action, rest) => call('POST', JSON.stringify({ action, ...rest }))

function show(name) {
  for (const id of ['signin', 'list', 'edit']) $(`#${id}`).hidden = id !== name
  $('#signout').hidden = name === 'signin'
  scrollTo(0, 0)
}

// Runs a change with the button locked, and puts any problem in the status line.
async function run(button, work, done) {
  button.disabled = true
  try {
    events = (await work()).events ?? events
    draw()
    say(done)
  } catch (error) {
    if (error.status === 401) show('signin')
    say(error.message)
  } finally { button.disabled = false }
}

function draw() {
  $('#list ul').replaceChildren(...events.map((event, i) => {
    const button = (label, onclick, cls = 'quiet') => {
      const node = el('button', { type: 'button', className: cls, textContent: label, onclick })
      node.setAttribute('aria-label', `${label}: ${event.title}`)
      return node
    }
    const move = (label, by, disabled) => Object.assign(button(label, (e) => run(e.target, () => act('move', { id: event.id, by }), `${event.title} moved.`)), { disabled })
    return el('li', {},
      event.image ? el('img', { src: event.image, alt: '' }) : el('div', { className: 'blank' }),
      el('div', {}, el('h3', { textContent: event.title }),
        el('p', { className: event.published ? '' : 'draft', textContent: event.published ? `Published${event.featured ? ', on the home page' : ''}${event.registerUrl ? '' : ', no Unstop link'}` : 'Not published' })),
      el('div', { className: 'do' },
        button('Edit', () => open(event), ''),
        button(event.published ? 'Unpublish' : 'Publish', (e) => run(e.target, () => act('publish', { id: event.id, published: !event.published }), `${event.title} is ${event.published ? 'no longer on the website' : 'now on the website'}.`)),
        move('Up', -1, i === 0), move('Down', 1, i === events.length - 1),
        button('Delete', (e) => {
          if (confirm(`Delete ${event.title}? This cannot be undone. To hide it for now, use Unpublish.`)) run(e.target, () => act('delete', { id: event.id }), `${event.title} was deleted.`)
        }, 'quiet danger'),
        el('a', { href: `/events/${event.slug}${event.published ? '' : '?preview'}`, target: '_blank', textContent: event.published ? 'View' : 'Preview' })))
  }))
}

function addRow(kind, values = {}) {
  const row = el('li')
  for (const [key, label] of Object.entries(ROWS[kind])) {
    const input = el(key === 'text' ? 'textarea' : 'input', { value: values[key] ?? '', maxLength: { text: kind === 'prizes' ? 300 : 600, amount: 80 }[key] ?? 120 })
    input.dataset.key = key
    row.append(el('label', {}, `${label} `, input))
  }
  row.append(el('button', { type: 'button', className: 'quiet', textContent: 'Remove', onclick: () => row.remove() }))
  $(`[data-rows=${kind}] ul`).append(row)
  return row
}

function setPoster(image) {
  current.image = image
  $('#poster').hidden = $('#noposter').hidden = !image
  if (image) $('#poster').src = image
}

function open(event) {
  current = { ...event }
  form.reset()
  $('h2', form).textContent = event.id ? event.title : 'New event'
  $('#problem').textContent = ''
  for (const input of form.elements) {
    if (!input.name) continue
    if (input.type === 'checkbox') input.checked = Boolean(event[input.name])
    else input.value = input.name === 'rules' ? (event.rules ?? []).join('\n') : event[input.name] ?? ''
  }
  for (const kind in ROWS) {
    $(`[data-rows=${kind}] ul`).replaceChildren()
    for (const row of event[kind] ?? []) addRow(kind, row)
  }
  setPoster(event.image ?? '')
  clean = JSON.stringify(collect())
  say('')
  show('edit')
  form.elements.title.focus({ preventScroll: true })
}

function collect() {
  const event = { ...current }
  for (const input of form.elements) if (input.name) event[input.name] = input.type === 'checkbox' ? input.checked : input.value
  event.rules = form.elements.rules.value.split('\n')
  for (const kind in ROWS) event[kind] = [...$(`[data-rows=${kind}] ul`).children].map((row) => Object.fromEntries([...row.querySelectorAll('[data-key]')].map((i) => [i.dataset.key, i.value])))
  return event
}
const dirty = () => !form.hidden && JSON.stringify(collect()) !== clean

// Posters are shrunk here to at most 1600 px, so a phone photo uploads quickly and the page stays light.
async function shrink(file) {
  const picture = await createImageBitmap(file).catch(() => { throw new Error('That file is not a picture this browser can open.') })
  const scale = Math.min(1, 1600 / Math.max(picture.width, picture.height))
  const canvas = el('canvas', { width: Math.round(picture.width * scale), height: Math.round(picture.height * scale) })
  canvas.getContext('2d').drawImage(picture, 0, 0, canvas.width, canvas.height)
  const encode = (type) => new Promise((done) => canvas.toBlob(done, type, 0.86))
  let blob = await encode('image/webp') // Safari returns a PNG here, which can be far larger
  if (blob.type !== 'image/webp' && file.type === 'image/jpeg') blob = await encode('image/jpeg')
  return { blob, width: canvas.width, height: canvas.height }
}

$('#file').onchange = async ({ target }) => {
  if (!target.files[0]) return
  const save = $('.save button')
  save.disabled = true
  $('#problem').textContent = ''
  say('Uploading the poster.')
  const event = current
  try {
    const { blob, width, height } = await shrink(target.files[0])
    const { image } = await call('PUT', blob, blob.type)
    if (current === event) { Object.assign(current, { imageW: width, imageH: height }); setPoster(image) }
    say('Poster uploaded. Save the event to use it.')
  } catch (error) {
    say('')
    $('#problem').textContent = error.message
  } finally { target.value = ''; save.disabled = false }
}
$('#noposter').onclick = () => setPoster('')
for (const box of document.querySelectorAll('[data-rows]')) $(':scope > button', box).onclick = () => $('input', addRow(box.dataset.rows)).focus()
for (const button of document.querySelectorAll('[data-close]')) button.onclick = () => { if (!dirty() || confirm('Leave without saving your changes?')) { say(''); show('list') } }
addEventListener('beforeunload', (e) => { if (dirty()) e.preventDefault() })

form.onsubmit = async (e) => {
  e.preventDefault()
  const save = $('.save button')
  save.disabled = true
  $('#problem').textContent = ''
  try {
    const event = collect()
    ;({ events } = await act('save', { event }))
    draw()
    show('list')
    say(`${event.title} was saved.${event.published ? '' : ' It is not published yet.'}`)
  } catch (error) {
    $('#problem').textContent = error.status === 401 ? 'You were signed out. Sign in from another tab, then save here again.' : error.message
  } finally { save.disabled = false }
}

$('#add').onclick = () => open({ published: false })
$('#signout').onclick = async () => {
  if (dirty() && !confirm('Sign out without saving your changes?')) return
  await act('signout').catch(() => {})
  clean = ''
  form.hidden = true
  location.reload()
}
$('#signin').onsubmit = async (e) => {
  e.preventDefault()
  const button = $('#signin button')
  button.disabled = true
  try {
    await act('signin', { password: e.target.password.value })
    e.target.reset()
    say('')
    await start()
  } catch (error) { say(error.message) } finally { button.disabled = false }
}

async function start() {
  try {
    ({ events } = await call('GET'))
    draw()
    show('list')
  } catch (error) {
    if (error.status !== 401) say(error.message)
    show('signin')
  }
}
start()
