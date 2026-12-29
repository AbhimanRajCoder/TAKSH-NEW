// Fills the event list on the home and register pages. Without it, the page still links to /events.
const list = document.querySelector('#cards')

async function load() {
  const response = await fetch('/api/page?cards')
  if (!response.ok) return
  const template = document.createElement('template')
  template.innerHTML = await response.text() // the server escapes every event field
  const items = template.content
  if (list.hasAttribute('data-registration')) {
    items.querySelectorAll('li:not([data-registration])').forEach((item) => item.remove())
    const open = Boolean(items.querySelector('a.button'))
    document.querySelector('#register-open').hidden = !open
    document.querySelector('#register-soon').hidden = open
  }
  list.replaceChildren(items)
  document.querySelector('#cards-fallback').hidden = true
  document.querySelector('#cards-empty').hidden = list.childElementCount > 0
}
load().catch(() => {})
