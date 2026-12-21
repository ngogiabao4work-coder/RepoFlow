import express from 'express'
import { build } from 'esbuild'
import { join } from 'node:path'
import { spawn } from 'node:child_process'
import * as icons from 'simple-icons'
import { root, repoId } from './lib/source.js'
import { catalog, identity, refresh, search, add } from './lib/github.js'
import { lessons, locate, promptFor } from './lib/lessons.js'
import { openEditor } from './lib/editor.js'
import examples from './lib/examples.js'

const port = 4318
const origin = 'http://127.0.0.1:' + port
const app = express()
const open = process.argv.includes('--open')
function browser() {
  spawn('rundll32.exe', ['url.dll,FileProtocolHandler', origin], {
    windowsHide: true,
    stdio: 'ignore',
    detached: true
  }).unref()
}

if (
  open &&
  (await fetch(origin + '/api/health', { signal: AbortSignal.timeout(1000) })
    .then((r) => r.text())
    .catch(() => '')) === 'repoflow'
) {
  browser()
  process.exit(0)
}

await build({
  absWorkingDir: root,
  entryPoints: ['ui/main.jsx'],
  bundle: true,
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  outdir: 'dist',
  loader: { '.woff2': 'file', '.woff': 'file' },
  minify: true
})

app.disable('x-powered-by')
app.use((req, res, next) => {
  if (req.headers.host !== '127.0.0.1:' + port && req.headers.host !== 'localhost:' + port)
    return res.sendStatus(403)
  if (
    req.method !== 'GET' &&
    (req.headers.origin !== 'http://' + req.headers.host || !req.is('application/json'))
  )
    return res.sendStatus(403)
  res.set(
    'Content-Security-Policy',
    "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'"
  )
  res.set('X-Content-Type-Options', 'nosniff')
  res.set('Cache-Control', 'no-store')
  next()
})
app.use(express.json({ limit: '12kb' }))
app.use('/example', examples)
app.get('/favicon.ico', (_, res) => res.status(204).end())
app.get('/api/health', (_, res) => res.send('repoflow'))
app.get('/api/library', async (_, res) => {
  const data = await catalog()
  const courses = await lessons()
  const entries = new Map(data.items.map((x) => [identity(x), x]))
  for (const lesson of courses) {
    const key = identity(lesson)
    if (!entries.has(key) || (entries.get(key).external && lesson.project)) {
      entries.set(key, {
        group: 'Khác',
        topic: 'Bài học',
        name: lesson.id.split('/')[1],
        description: lesson.intro,
        ...entries.get(key),
        ...lesson.project,
        id: lesson.id
      })
    }
  }
  const order = ['express', 'requests', 'fuse', 'zustand', 'flask', 'axios']
  courses.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key))
  res.json({ items: [...entries.values()], time: data.time, lessons: courses })
})
app.get('/api/github', async (req, res) => res.json(await search(req.query.q)))
app.post('/api/add', async (req, res) => res.json(await add(req.body.id)))
app.post('/api/refresh', async (_, res) => res.json(await refresh()))
app.get('/api/prompt', (req, res) =>
  res.json({ prompt: promptFor(repoId(req.query.id)) + 'cách áp dụng vào một dự án nhỏ.' })
)
app.post('/api/open', async (req, res) => {
  const lesson = (await lessons()).find((item) => item.key === req.body.lesson)
  if (!lesson) return res.status(404).json({ error: 'Không tìm thấy bài học.' })
  const location = await locate(lesson, req.body.step)
  await openEditor(location)
  res.json({ line: location.line })
})

const brands = new Map(Object.values(icons).map((icon) => [icon.slug, icon]))
app.get('/brand/:slug', (req, res) => {
  const mark = brands.get(req.params.slug)
  if (!mark) return res.sendStatus(404)
  const ink = {
    react: '08769F',
    python: '286DA1',
    javascript: '876400',
    n8n: 'D74155',
    flutter: '167CC1',
    huggingface: 'A87100',
    vscodium: '137ABA',
    vite: '6659D7',
    tailwindcss: '0888AD',
    svelte: 'DC4312'
  }
  const color = ink[mark.slug] || mark.hex
  res.type('image/svg+xml').send(mark.svg.replace('<svg ', '<svg fill="#' + color + '" '))
})
app.use(express.static(join(root, 'dist')))
app.use(express.static(join(root, 'public')))
app.use((err, req, res, next) => {
  console.error(err.message)
  const network = err.message === 'fetch failed' || err.name === 'TimeoutError'
  res
    .status(400)
    .json({ error: network ? 'Không kết nối được với GitHub. Kiểm tra mạng rồi thử lại.' : err.message })
})
app.listen(port, '127.0.0.1', () => {
  console.log('RepoFlow · ' + origin)
  if (open) browser()
})
