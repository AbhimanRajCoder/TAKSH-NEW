const list = document.querySelector('#cards')

function watchPictures(root) {
  for (const image of root.querySelectorAll('.object')) {
    const hide = () => { image.hidden = true }
    image.addEventListener('error', hide, { once: true })
    if (image.complete && !image.naturalWidth) hide()
  }
}

async function load() {
  const response = await fetch('/api/page?cards')
  if (!response.ok) return
  const template = document.createElement('template')
  template.innerHTML = await response.text()
  const items = template.content
  if (list.hasAttribute('data-registration')) {
    items.querySelectorAll('li:not([data-registration])').forEach(item => item.remove())
    for (const link of items.querySelectorAll('.button')) link.parentElement.prepend(link)
    const open = Boolean(items.querySelector('a.button'))
    document.querySelector('#register-open').hidden = !open
    document.querySelector('#register-soon').hidden = open
    document.querySelector('#cards-fallback').hidden = true
  } else {
    const featured = [...items.querySelectorAll('[data-featured]')]
    const selection = featured.length ? featured : [...items.children]
    const shown = selection.slice(0, 2)
    const others = document.querySelector('#others')
    others.replaceChildren(...[...items.children].filter(item => !shown.includes(item)))
    others.querySelectorAll('.summary, .facts, .prize, .button, .soon').forEach(element => element.remove())
    watchPictures(others)
    items.replaceChildren(...shown)
    items.querySelectorAll('.button, .soon, .facts').forEach(element => element.remove())
  }
  list.replaceChildren(items)
  watchPictures(list)
  document.querySelector('#cards-empty').hidden = list.childElementCount > 0
}

if (list) load().catch(() => {})
else watchPictures(document)
