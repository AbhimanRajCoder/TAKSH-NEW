import { mkdirSync, readFileSync, renameSync } from 'node:fs'
import { Readable } from 'node:stream'
import { defineConfig, loadEnv } from 'vite'
import site from './site.config.js'

const pages = ['index', 'story', 'club', 'register', 'admin', '404', 'shell']
const partial = (name) => readFileSync(new URL(`./partials/${name}.html`, import.meta.url), 'utf8')
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL

const values = {
  when: [site.dates, site.month].filter(Boolean).join(' '),
  email: site.email,
  origin: host ? `https://${host}` : '',
}

// Fills <!-- header --> style partials and {{values}} into every page.
const template = {
  name: 'template',
  transformIndexHtml: {
    order: 'pre',
    handler(html, { path }) {
      const page = path.replace(/^\/|\.html$/g, '') || 'index'
      return html
        .replace(/<!-- (head|header|footer) -->/g, (_, name) => partial(name))
        .replaceAll(`href="/${page}"`, `href="/${page}" aria-current="page"`)
        .replace(/{{(\w+)}}/g, (all, key) => values[key] ?? (page === 'shell' ? all : { path: page === 'index' ? '/' : `/${page}`, image: '/img/share.jpg' }[key]))
    },
  },
}

// The event pages are made on request, so their shell must not be served as a page of its own.
const shell = { name: 'shell', apply: 'build', closeBundle() { mkdirSync('build', { recursive: true }); renameSync('dist/shell.html', 'build/shell.html') } }

// Runs api/ in `npm run dev` and `npm run preview` the way Vercel does.
const serve = (load, getShell) => (server) => {
  server.middlewares.use(async (req, res, next) => {
    const url = new URL(req.url, `http://${req.headers.host}`)
    const name = /^\/api\/(page|admin|poster)$/.exec(url.pathname)?.[1] ?? (/^\/events(\/|$)/.test(url.pathname) ? 'page' : url.pathname.startsWith('/posters/') ? 'poster' : null)
    if (!name) return next()
    try {
      const handler = await load(server, name)
      const request = new Request(url, { method: req.method, headers: req.headers, ...(/GET|HEAD/.test(req.method) ? {} : { body: Readable.toWeb(req), duplex: 'half' }) })
      let html
      if (name === 'page') html = await getShell(server, url)
      const response = name === 'page' ? await handler.render(request, () => html) : await handler[req.method]?.(request) ?? new Response('', { status: 405 })
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(Buffer.from(await response.arrayBuffer()))
    } catch (error) { next(error) }
  })
}
const api = {
  name: 'api',
  config: (_, { mode }) => { for (const [k, v] of Object.entries(loadEnv(mode, process.cwd(), ''))) process.env[k] ??= v },
  configureServer: serve((server, name) => server.ssrLoadModule(`/api/${name}.js`), (server) => server.transformIndexHtml('/shell.html', readFileSync('shell.html', 'utf8'))),
  configurePreviewServer: serve((_, name) => import(new URL(`./api/${name}.js`, import.meta.url)), () => readFileSync('build/shell.html', 'utf8')),
}

export default defineConfig({
  appType: 'mpa',
  plugins: [template, shell, api],
  build: { rolldownOptions: { input: Object.fromEntries(pages.map((p) => [p, `${p}.html`])) } },
})
