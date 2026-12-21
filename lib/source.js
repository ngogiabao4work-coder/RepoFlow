import { createWriteStream, existsSync } from 'node:fs'
import { mkdir, readFile, rename, rm, writeFile, mkdtemp } from 'node:fs/promises'
import { join, resolve, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pipeline } from 'node:stream/promises'
import { promisify } from 'node:util'
import yauzl from 'yauzl'

export const root = fileURLToPath(new URL('../', import.meta.url))
export const cache = join(root, '.cache')
const sourceDir = join(cache, 'sources')
const pending = new Map()

export function repoId(value) {
  const match = String(value)
    .trim()
    .match(/^(?:https:\/\/github\.com\/)?([a-z0-9][a-z0-9-]{0,38})\/([a-z0-9_.-]{1,100})\/?(?:[?#].*)?$/i)
  if (!match) throw Error('Dùng link https://github.com/chủ-sở-hữu/tên-repo hoặc chủ-sở-hữu/tên-repo.')
  const name = match[2].replace(/\.git$/i, '')
  if (!name || /^\.+$/.test(name)) throw Error('Tên repo không hợp lệ.')
  return match[1] + '/' + name
}

export function sha(value) {
  if (!/^[a-f0-9]{40}$/.test(value)) throw Error('Cần mã commit đủ 40 ký tự.')
  return value
}

export function sourcePath(id, commit) {
  return join(sourceDir, repoId(id).toLowerCase().replace('/', '+'), sha(commit))
}

export function safeFile(folder, path) {
  const parts = path.split('/')
  const invalid = parts.some(
    (part) =>
      !part ||
      part.endsWith('.') ||
      part.endsWith(' ') ||
      /[\\:*?"<>|\x00-\x1f]/.test(part) ||
      /^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(part)
  )
  if (invalid || parts.includes('.git')) throw Error('Đường dẫn nguồn không hợp lệ.')
  return resolve(folder, ...parts)
}

async function unpack(archive, target) {
  let size = 0
  let count = 0
  for await (const entry of archive.eachEntry()) {
    const path = entry.fileName.split('/').slice(1).join('/')
    if (!path || path.endsWith('/') || entry.externalFileAttributes >>> 28 === 10) continue
    if (/(^|\/)(\.git|\.vscode|\.idea|node_modules)\//i.test(path)) continue
    if (
      !/^\.(?:[cm]?[jt]sx?|vue|svelte|astro|pyi?|rb|go|php|rs|swift|kt|java|scala|cs|cpp|hpp|cc|c|h|html?|css|scss|yaml|yml|toml|mdx?|rst|json|txt|sql|sh|dart|lua|zig|exs?|clj|r|jl|m|tsx|ipynb)$/i.test(
        extname(path)
      )
    )
      continue
    if (entry.uncompressedSize > 3_000_000 || /\.min\.[cm]?js$/i.test(path)) continue
    size += entry.uncompressedSize
    if (size > 240_000_000 || ++count > 24000)
      throw Error('Repo quá lớn. Hãy gửi Codex link và tên tính năng muốn học để chọn tệp cần thiết.')
    const file = safeFile(target, path)
    await mkdir(resolve(file, '..'), { recursive: true })
    const stream = await promisify(archive.openReadStream.bind(archive))(entry)
    await pipeline(stream, createWriteStream(file, { flags: 'wx' }))
  }
  if (!count) throw Error('Không tìm thấy mã nguồn dạng văn bản để mở.')
}

async function download(id, ref) {
  await mkdir(sourceDir, { recursive: true })
  const temp = await mkdtemp(join(sourceDir, 'tmp-'))
  const zip = join(temp, 'source.zip')
  try {
    const response = await fetch('https://codeload.github.com/' + id + '/zip/' + ref, {
      signal: AbortSignal.timeout(90000)
    })
    if (!response.ok) throw Error('Không tải được mã nguồn công khai từ GitHub (' + response.status + ').')
    await pipeline(
      response.body,
      async function* (chunks) {
        let bytes = 0
        for await (const chunk of chunks) {
          bytes += chunk.byteLength
          if (bytes > 110_000_000) throw Error('Bản nén vượt 110 MB. Hãy chọn một phần nhỏ hơn cùng Codex.')
          yield chunk
        }
      },
      createWriteStream(zip)
    )
    const archive = await promisify(yauzl.open)(zip, {
      lazyEntries: true,
      autoClose: false,
      strictFileNames: true
    })
    try {
      const commit = sha(archive.comment.toString())
      if (ref !== 'HEAD' && ref !== commit) throw Error('Phiên bản tải về chưa khớp bài học.')
      const folder = sourcePath(id, commit)
      if (!existsSync(folder)) {
        const staged = join(temp, 'files')
        await unpack(archive, staged)
        await mkdir(resolve(folder, '..'), { recursive: true })
        await rename(staged, folder).catch((error) => {
          if (!existsSync(folder)) throw error
        })
      }
      return { id, commit, folder }
    } finally {
      archive.close()
    }
  } finally {
    await rm(temp, { recursive: true, force: true })
  }
}

export async function prepare(value, ref = 'HEAD') {
  const id = repoId(value)
  if (ref !== 'HEAD') {
    const folder = sourcePath(id, ref)
    if (existsSync(folder)) return { id, commit: ref, folder }
  }
  const key = id.toLowerCase() + '@' + ref
  if (!pending.has(key))
    pending.set(
      key,
      download(id, ref).finally(() => pending.delete(key))
    )
  return pending.get(key)
}

export async function readJSON(path, fallback) {
  try {
    return JSON.parse(await readFile(path, 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT' && fallback !== undefined) return fallback
    throw error
  }
}

export async function saveJSON(path, value) {
  await mkdir(resolve(path, '..'), { recursive: true })
  const tmp = path + '.' + crypto.randomUUID()
  await writeFile(tmp, JSON.stringify(value, null, 2))
  await rename(tmp, path)
}
