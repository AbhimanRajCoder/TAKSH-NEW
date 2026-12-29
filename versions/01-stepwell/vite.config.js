import site from './site.config.js'

const values = { when: [site.dates, site.month].filter(Boolean).join(' '), email: site.email, origin: '', path: '/' }

export default {
  plugins: [{ name: 'values', transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/{{(\w+)}}/g, (_, key) => values[key] ?? '') } }],
}
