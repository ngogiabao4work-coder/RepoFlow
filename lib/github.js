import { join } from 'node:path'
import { cache, root, readJSON, saveJSON, repoId } from './source.js'
import curated from '../data/catalog.json' with { type: 'json' }

const metadata = join(root, 'data/github.json')
const custom = join(cache, 'added.json')
const searches = new Map()
let syncing
let pendingAdd = Promise.resolve()

export function identity(project) {
  return project.id.toLowerCase()
}

async function api(path) {
  const response = await fetch('https://api.github.com/' + path, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'RepoFlow-Local' },
    signal: AbortSignal.timeout(18000)
  })
  if (response.status === 404)
    throw Error('Không tìm thấy repo công khai. Kiểm tra lại chủ sở hữu và tên repo.')
  if (response.status === 403 || response.status === 429)
    throw Error('GitHub đang giới hạn lượt truy cập. Bạn có thể mở các bài đã lưu và thử lại sau.')
  if (!response.ok) throw Error('GitHub trả về lỗi ' + response.status + '. Vui lòng thử lại sau.')
  return response.json()
}

function stats(item) {
  return { id: repoId(item.full_name), stars: item.stargazers_count, language: item.language || 'Khác' }
}

const groups = [
  [
    'AI & máy học',
    /llm|machine-learning|artificial-intelligence|deep-learning|chatgpt|neural-network|generative-ai/
  ],
  ['Tự động hóa', /automation|workflow|scraper|crawler|browser-automation/],
  ['Dữ liệu', /database|data-science|search-engine|sql|visualization|analytics/],
  ['DevOps', /devops|docker|kubernetes|monitoring|infrastructure/],
  ['Ứng dụng & đồ họa', /game|android|ios|flutter|electron|3d|graphics/],
  ['Web & giao diện', /react|vue|frontend|front-end|angular|css|svelte|ui-kit/],
  ['Backend & API', /backend|api|web-framework|http|server/],
  ['Công cụ lập trình', /developer-tools|vscode|cli|editor|compiler|programming-language/]
]

function remote(item) {
  const tags = item.topics || []
  const group = groups.find(([, pattern]) => tags.some((tag) => pattern.test(tag)))
  return {
    ...stats(item),
    name: item.name,
    group: group?.[0] || 'Khác',
    topic: tags[0] || item.language || 'GitHub',
    description: item.description || 'Xem mục README trên GitHub để tìm ví dụ sử dụng.',
    tags: tags.slice(0, 8),
    external: true
  }
}

export async function catalog() {
  const { items, time } = await readJSON(metadata)
  const byId = new Map(items.map((x) => [identity(x), x]))
  const entries = curated.map((item) => ({ ...item, ...byId.get(identity(item)) }))
  const added = await readJSON(custom, [])
  return { time, items: [...entries, ...added.filter((x) => !byId.has(identity(x)))] }
}

async function sync() {
  const previous = await readJSON(metadata)
  if (Date.now() - previous.time < 15 * 60000) return { cached: true, time: previous.time }
  const q = curated.map((x) => 'repo:' + x.id).join(' ')
  const result = await api('search/repositories?per_page=100&q=' + encodeURIComponent(q))
  const updated = new Map(result.items.map((x) => [x.full_name.toLowerCase(), stats(x)]))
  const items = previous.items.map((x) => updated.get(identity(x)) || x)
  const time = Date.now()
  await saveJSON(metadata, { items, time })
  return { time, updated: updated.size }
}

export function refresh() {
  syncing ??= sync().finally(() => {
    syncing = null
  })
  return syncing
}

export async function search(text) {
  const q = String(text || '')
    .trim()
    .slice(0, 110)
  if (q.length < 2) throw Error('Nhập ít nhất 2 ký tự để tìm trên GitHub.')
  const key = q.toLowerCase()
  const hit = searches.get(key)
  if (hit && Date.now() - hit.time < 3600000) return hit.result
  const result = api(
    'search/repositories?per_page=24&sort=stars&order=desc&q=' +
      encodeURIComponent(q + ' archived:false fork:false')
  )
    .then((data) => data.items.map(remote))
    .catch((error) => {
      searches.delete(key)
      throw error
    })
  if (searches.size >= 80) searches.delete(searches.keys().next().value)
  searches.set(key, { time: Date.now(), result })
  return result
}

export function add(value) {
  const id = repoId(value)
  const save = async () => {
    const { items } = await catalog()
    const existing = items.find((x) => identity(x) === id.toLowerCase())
    if (existing) return existing
    let repo
    for (const hit of searches.values()) {
      const list = await hit.result.catch(() => [])
      repo = list.find((x) => identity(x) === id.toLowerCase())
      if (repo) break
    }
    repo ??= remote(await api('repos/' + id))
    const known = items.find((x) => identity(x) === identity(repo))
    if (known) return known
    const list = await readJSON(custom, [])
    await saveJSON(custom, [repo, ...list])
    return repo
  }
  const task = pendingAdd.then(save)
  pendingAdd = task.catch(() => {})
  return task
}
