// The featured events, as last saved from the admin page. If this fails, the "See all events" button still works.
const response = await fetch('/api/page?cards').catch(() => null)
if (response?.ok) document.querySelector('#cards').innerHTML = await response.text() // escaped on the server
