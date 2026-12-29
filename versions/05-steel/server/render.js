// Turns events into HTML. shell.html supplies the head, header and footer.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const paragraphs = (s) => s.split(/\n{2,}/).filter(Boolean).map((p) => `<p>${esc(p).replaceAll('\n', '<br />')}</p>`).join('')
const facts = (...parts) => { const s = parts.filter(Boolean).map(esc).join('. '); return s && `<p class="facts">${s}</p>` }
const picture = (e, eager) => `<img src="${esc(e.image)}" alt="${esc(e.imageAlt)}" width="${e.imageW}" height="${e.imageH}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} />`
const register = (e, cls = 'button') => e.registerUrl
  ? `<a class="${cls}" href="${esc(e.registerUrl)}" target="_blank" rel="noopener">Register on Unstop</a>`
  : ''
const link = (e) => `/events/${esc(e.slug)}`

function page(shell, { title, description, image, path, main }) {
  const values = { title: esc(title), description: esc(description), image: esc(image || '/img/share.jpg'), path: esc(path), main }
  return shell.replaceAll('href="/events"', 'href="/events" aria-current="page"').replace(/{{(\w+)}}/g, (all, key) => values[key] ?? all)
}

// Only these slugs have illustrations. A poster uploaded by the organiser
// takes priority over the illustrations, including the generic one.
const illustrated = new Set([
  'ventureforge', 'brandstorm', 'dalaal-street', 'startup-dealroom',
  'boardroom-challenge', 'investors-arena', 'founder-session', 'concert',
])

export function cards(events) {
  // Stable grouping preserves the admin's order within each group.
  return [...events.filter(e => e.featured), ...events.filter(e => !e.featured)].map(entry).join('')
}

function entry(e) {
  const uploaded = /^\/posters\/[\w-]+\.(webp|jpg|png)$/.test(e.image)
  const artwork = illustrated.has(e.slug) ? e.slug : 'generic'
  const src = uploaded ? e.image : `/img/events/${artwork}.webp`
  const meta = [e.category, e.team].filter(Boolean).map(value => `<span>${esc(value)}</span>`).join('')
  const registration = e.needsRegistration || e.registerUrl
  const action = register(e, 'event-register primary on-white')
  return `<li class="event-row${e.featured ? ' featured' : ''}"${registration ? ' data-registration' : ''}>
    <a class="event-link" href="${link(e)}">
      <img src="${esc(src)}" alt="${uploaded ? esc(e.imageAlt || '') : ''}" width="600" height="600" loading="lazy" decoding="async" />
      <div class="event-copy"><h3>${esc(e.title)}</h3>${meta ? `<p class="event-meta">${meta}</p>` : ''}<p class="event-summary">${esc(e.summary)}</p></div>
      ${registration && !action ? '<span class="event-soon">Registration opens soon</span>' : ''}
    </a>${action}
  </li>`
}

export function eventsPage(shell, events, when) {
  const shown = events.filter((e) => e.image)
  const rest = events.filter((e) => !e.image)
  return page(shell, {
    title: 'Events at Taksh', path: '/events',
    description: events.length ? `${events.slice(0, 6).map((e) => e.title).join(', ')} and more at Taksh.` : 'The events at Taksh, the E-Summit of Newton School of Technology.',
    main: `<section class="intro"><h1>Find your way into Taksh</h1><p>${esc(when)}, Newton School of Technology, Pune. Registration is on Unstop.</p></section>
${shown.map((e, i) => `<section class="exhibit"><a class="poster" href="${link(e)}" tabindex="-1" aria-hidden="true">${picture(e, i === 0)}</a><div><h2><a href="${link(e)}">${esc(e.title)}</a></h2>${facts(e.category, e.team)}<p>${esc(e.summary)}</p><p class="acts"><a class="button plain" href="${link(e)}">See ${esc(e.title)}</a>${register(e)}</p></div></section>`).join('\n')}
${rest.length ? `<section class="list names">${shown.length ? '<h2>Also at Taksh</h2>' : '<h2 class="hidden">Events</h2>'}<dl>${rest.map((e) => `<div><dt><a href="${link(e)}">${esc(e.title)}</a></dt><dd>${facts(e.category, e.team)}<p>${esc(e.summary)}</p></dd></div>`).join('')}</dl></section>` : ''}
${events.length ? '' : '<section class="note"><h2>Events will be announced here soon</h2></section>'}`,
  })
}

export function eventPage(shell, e, others) {
  const details = [['When', e.date], ['Where', e.venue], ['Who', e.team], ['Register by', e.deadline], ['Questions', e.contact]].filter(([, v]) => v)
  return page(shell, {
    title: `${e.title} at Taksh`, description: e.summary || e.tagline || e.title, image: e.image, path: `/events/${e.slug}`,
    main: `<section class="exhibit event-top">${e.image ? picture(e, true) : '<img class="hall" src="/img/arch.webp" alt="" width="1920" height="1200" fetchpriority="high" />'}<div><p><a href="/events">All events</a></p><h1>${esc(e.title)}</h1>${facts(e.category)}${e.tagline ? `<p class="when">${esc(e.tagline)}</p>` : ''}
${details.length ? `<dl class="details">${details.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
${register(e) || (e.needsRegistration ? '<p class="soon">Registration opens here soon, on Unstop.</p>' : '')}</div></section>
${e.description ? `<section class="about">${paragraphs(e.description)}</section>` : ''}
${e.schedule.length ? `<section class="sand plan"><h2>How it runs</h2><ol>${e.schedule.map((s) => `<li><p class="time">${esc(s.when)}</p><div><h3>${esc(s.title)}</h3>${paragraphs(s.text)}</div></li>`).join('')}</ol></section>` : ''}
${e.prizes.length ? `<section class="prizes"><h2>Prizes</h2><ul>${e.prizes.map((p) => `<li><strong>${esc(p.amount || p.title)}</strong>${p.amount && p.title ? `<h3>${esc(p.title)}</h3>` : ''}${paragraphs(p.text)}</li>`).join('')}</ul></section>` : ''}
${e.rules.length ? `<section class="rules"><h2>Rules</h2><ul>${e.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></section>` : ''}
${others.length ? `<section class="others"><h2>More at Taksh</h2><ul>${others.map((o) => `<li><a href="${link(o)}">${esc(o.title)}</a></li>`).join('')}</ul></section>` : ''}`,
  })
}

export const messagePage = (shell, title, text) => page(shell, { title: `${title}, Taksh`, description: text, path: '/events',
  main: `<section class="intro message"><h1>${esc(title)}</h1><p>${esc(text)}</p><a class="button" href="/events">See all events</a></section>` })
