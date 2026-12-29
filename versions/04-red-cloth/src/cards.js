// The direct link to /events remains available without the inline ledger.
const cards = document.querySelector('#cards')
async function loadCards() {
  const response = await fetch('/api/page?cards')
  if (response.ok) {
    cards.innerHTML = await response.text() // Event fields are escaped by the server.
    cards.dispatchEvent(new Event('cardsready'))
  }
}

loadCards().catch(() => {}).finally(() => {
  if (!cards.childElementCount) {
    document.querySelector('.margin p').textContent = 'Find the latest event details and registration links on the events page.'
  }
})
