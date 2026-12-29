// Turns events into HTML. shell.html supplies the head, header and footer.
import { punches } from '../src/punches.js'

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

// Keep the admin's four featured picks at the front of the ledger.
// The remaining entries also get a punch, even without a poster.
export function cards(events) {
  const featured = events.filter(e => e.featured && e.image).slice(0, 4)
  const lineup = [...featured, ...events.filter(e => !featured.includes(e))]
  return lineup.slice(0, 12).map(entry).join('')
}

function entry(e) {
  const index = punches.findIndex(({ slug }) => !slug || slug === e.slug)
  const symbol = `<svg aria-hidden="true" viewBox="0 0 48 48" width="48" height="48" fill="currentColor"><path fill-rule="evenodd" d="${punches[index].path}"/></svg>`
  const title = esc(e.title)
  return `<li><a href="${link(e)}">${symbol}<h3>${title}</h3><p>${esc(e.summary)}</p></a><button type="button" data-punch="${index}" data-slug="${esc(e.slug)}" aria-label="Strike ${title}" aria-pressed="false"><span>Strike</span></button></li>`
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
