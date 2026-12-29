const list = document.querySelector('#cards')
const registration = list.hasAttribute('data-registration')

async function loadCards() {
  const response = await fetch('/api/page?cards')
  if (!response.ok) return

  // Filter before insertion so the register page never loads unrelated images.
  const template = document.createElement('template')
  template.innerHTML = await response.text() // Event fields are escaped by the server.
  const entries = template.content
  if (registration) {
    entries.querySelectorAll('li:not([data-registration])').forEach(row => row.remove())
    const open = Boolean(entries.querySelector('.event-register'))
    document.querySelector('#register-open').hidden = !open
    document.querySelector('#register-soon').hidden = open
  }

  list.style.setProperty('--featured', Math.min(4, entries.querySelectorAll('.featured').length) || 1)
  list.replaceChildren(entries)
  document.querySelector('#cards-fallback').hidden = true
  document.querySelector('#cards-empty').hidden = list.childElementCount !== 0
}

// The HTML already links to /events while loading, offline and without JavaScript.
loadCards().catch(() => {}).finally(() => list.setAttribute('data-loaded', ''))
