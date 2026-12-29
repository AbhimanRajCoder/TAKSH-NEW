// Turns events into HTML. shell.html supplies the head, header and footer.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const paragraphs = (s) => s.split(/\n{2,}/).filter(Boolean).map((p) => `<p>${esc(p).replaceAll('\n', '<br />')}</p>`).join('')
const facts = (...parts) => { const s = parts.filter(Boolean).map(esc).join('. '); return s && `<p class="facts">${s}</p>` }
const objects = new Set(['ventureforge', 'brandstorm', 'investors-arena', 'startup-dealroom', 'emerging-ventures', 'mentor-hours', 'boardroom-challenge', 'founder-session', 'dalaal-street', 'concert'])
function picture(event, eager = false) {
  const object = objects.has(event.slug) ? event.slug : 'generic'
  const source = event.image || `/objects/${object}.webp`
  return `<img class="${event.image ? 'poster' : 'object'}" src="${esc(source)}" alt="${event.image ? esc(event.imageAlt) : ''}" width="${esc(event.image ? event.imageW : 900)}" height="${esc(event.image ? event.imageH : 900)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} />`
}
const register = (e, cls = 'button') => e.registerUrl
  ? `<a class="${cls}" href="${esc(e.registerUrl)}" target="_blank" rel="noopener">Register on Unstop</a>`
  : ''
const link = (e) => `/events/${esc(e.slug)}`

function page(shell, { title, description, image, path, main }) {
  const values = { title: esc(title), description: esc(description), image: esc(image || '/img/share.jpg'), path: esc(path), main }
  return shell.replaceAll('href="/events"', 'href="/events" aria-current="page"').replace(/{{(\w+)}}/g, (all, key) => values[key] ?? all)
}

const soon = '<p class="soon">Registration opens soon</p>'

const state = (e) => register(e) || (e.needsRegistration ? soon : '')
export function cards(events) {
  return events.map(event => `<li class="event"${event.featured ? ' data-featured' : ''}${event.needsRegistration || event.registerUrl ? ' data-registration' : ''}>
    ${picture(event)}
    <div>
      <h3>${esc(event.title)}</h3>
      <p class="summary">${esc(event.summary)}</p>
      ${facts(event.category, event.team)}
      ${event.prizes[0]?.amount ? `<p class="prize">${esc(event.prizes[0].amount)} ${esc(event.prizes[0].title)}</p>` : ''}
      <div class="actions"><a class="more" href="${link(event)}">View event<span class="hidden">: ${esc(event.title)}</span></a>${state(event)}</div>
    </div>
  </li>`).join('')
}

export function eventsPage(shell, events, when) {
  return page(shell, {
    title: 'Events at TAKSH', path: '/events',
    description: events.length ? `${events.slice(0, 6).map((e) => e.title).join(', ')} and more at TAKSH.` : 'The events at TAKSH, the E-Summit of Newton School of Technology.',
    main: `<section class="intro"><h1>Events</h1><p>${esc(when)} at Newton School of Technology, Pune. Registration is on Unstop.</p></section>
<section class="programme">${events.length ? `<h2 class="hidden">All events</h2><ul class="cards">${cards(events)}</ul>` : '<h2>Events will be announced here soon</h2>'}</section>`,
  })
}

export function eventPage(shell, e, others) {
  const details = [['When', e.date], ['Where', e.venue], ['Who', e.team], ['Register by', e.deadline], ['Questions', e.contact]].filter(([, v]) => v)
  const next = others.slice(0, 4)
  return page(shell, {
    title: `${e.title} at TAKSH`, description: e.summary || e.tagline || e.title, image: e.image, path: `/events/${e.slug}`,
    main: `<section class="intro event-top"><div><a href="/events">All events</a><h1>${esc(e.title)}</h1><p class="tagline">${esc(e.tagline || e.category)}</p>${state(e)}</div>
${picture(e, true)}</section>
<section class="overview"><div class="about"><h2>About the event</h2>${paragraphs(e.description || e.summary)}</div>
${details.length ? `<dl class="details">${details.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
</section>
${e.prizes.length ? `<section class="prizes"><h2>Prizes</h2><ul>${e.prizes.map((p) => `<li><strong>${esc(p.amount || p.title)}</strong>${p.amount && p.title ? `<h3>${esc(p.title)}</h3>` : ''}${paragraphs(p.text)}</li>`).join('')}</ul></section>` : ''}
${e.schedule.length ? `<section class="rounds"><h2>How it runs</h2><ol>${e.schedule.map((s) => `<li><p class="time">${esc(s.when)}</p><h3>${esc(s.title)}</h3>${paragraphs(s.text)}</li>`).join('')}</ol></section>` : ''}
${e.rules.length ? `<section class="rules"><h2>Rules</h2><ul>${e.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></section>` : ''}
${next.length ? `<section class="programme"><h2>More events</h2><ul class="cards rows">${cards(next)}</ul></section>` : ''}`,
  })
}

export const messagePage = (shell, title, text) => page(shell, { title: `${title}, TAKSH`, description: text, path: '/events',
  main: `<section class="intro message"><h1>${esc(title)}</h1><p>${esc(text)}</p><p class="actions"><a class="button" href="/events">See all events</a></p></section>` })
