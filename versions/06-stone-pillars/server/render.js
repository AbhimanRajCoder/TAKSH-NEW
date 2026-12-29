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

// Which pillar stands beside an event that has no poster.
const PILLARS = { ventureforge: 1, brandstorm: 2, 'dalaal-street': 3, 'boardroom-challenge': 4, 'investors-arena': 5, 'startup-dealroom': 6, 'founder-session': 7 }
const pillar = (e) => PILLARS[e.slug] ?? ([...e.slug].reduce((n, c) => n + c.charCodeAt(0), 0) % 7) + 1

const soon = '<p class="soon">Registration opens soon</p>'

// Events with a poster that are marked for the home page come first and large. The admin's order is kept within each group.
export function cards(events) {
  const big = events.filter((e) => e.featured && e.image)
  return [...big.map(card), ...events.filter((e) => !big.includes(e)).map(row)].join('')
}
const state = (e) => register(e) || (e.needsRegistration ? soon : '')
const flag = (e) => (e.needsRegistration || e.registerUrl ? ' data-registration' : '')
const card = (e) => `<li class="card"${flag(e)}>
  <a href="${link(e)}">${picture(e)}<h3>${esc(e.title)}</h3></a>
  ${e.prizes[0]?.amount ? `<p class="prize"><strong>${esc(e.prizes[0].amount)}</strong> ${esc(e.prizes[0].title)}</p>` : ''}
  <p>${esc(e.summary)}</p>${facts(e.category, e.team)}
  <div class="actions">${state(e)}<a class="more" href="${link(e)}">Rounds and rules<span class="hidden"> for ${esc(e.title)}</span></a></div>
</li>`
const row = (e) => `<li class="row"${flag(e)}><h3><a href="${link(e)}">${esc(e.title)}</a></h3><p>${esc(e.summary)}</p>${facts(e.category)}${state(e)}</li>`

export function eventsPage(shell, events, when) {
  return page(shell, {
    title: 'Events at TAKSH', path: '/events',
    description: events.length ? `${events.slice(0, 6).map((e) => e.title).join(', ')} and more at TAKSH.` : 'The events at TAKSH, the E-Summit of Newton School of Technology.',
    main: `<section class="intro"><h1>Events at TAKSH</h1><p>${esc(when)}, Newton School of Technology, Pune. Registration is on Unstop.</p></section>
<section class="programme">${events.length ? `<h2 class="hidden">All events</h2><ul class="cards">${cards(events)}</ul>` : '<h2>Events will be announced here soon</h2>'}</section>`,
  })
}

export function eventPage(shell, e, others) {
  const details = [['When', e.date], ['Where', e.venue], ['Who', e.team], ['Register by', e.deadline], ['Questions', e.contact]].filter(([, v]) => v)
  const next = others.slice(0, 4)
  return page(shell, {
    title: `${e.title} at TAKSH`, description: e.summary || e.tagline || e.title, image: e.image, path: `/events/${e.slug}`,
    main: `<section class="intro event-top${e.image ? '' : ' standing'}"><div><p><a href="/events">All events</a></p><h1>${esc(e.title)}</h1><p class="tagline">${esc(e.tagline || e.category)}</p>
${e.description ? `<div class="about">${paragraphs(e.description)}</div>` : ''}
${details.length ? `<dl class="details">${details.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
${state(e)}</div>${e.image ? picture(e, true) : `<img class="pillar" src="/hero/pillar-${pillar(e)}.webp" alt="" width="300" height="900" fetchpriority="high" />`}</section>
${e.prizes.length ? `<section class="prizes"><h2>Prizes</h2><ul>${e.prizes.map((p) => `<li><strong>${esc(p.amount || p.title)}</strong>${p.amount && p.title ? `<h3>${esc(p.title)}</h3>` : ''}${paragraphs(p.text)}</li>`).join('')}</ul></section>` : ''}
${e.schedule.length ? `<section class="rounds"><h2>How it runs</h2><ol>${e.schedule.map((s) => `<li><p class="time">${esc(s.when)}</p><h3>${esc(s.title)}</h3>${paragraphs(s.text)}</li>`).join('')}</ol></section>` : ''}
${e.rules.length ? `<section class="rules"><h2>Rules</h2><ul>${e.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></section>` : ''}
${next.length ? `<section class="programme"><h2>More at TAKSH</h2><ul class="cards rows">${next.map(row).join('')}</ul></section>` : ''}`,
  })
}

export const messagePage = (shell, title, text) => page(shell, { title: `${title}, TAKSH`, description: text, path: '/events',
  main: `<section class="intro message"><h1>${esc(title)}</h1><p>${esc(text)}</p><p class="actions"><a class="button" href="/events">See all events</a></p></section>` })
