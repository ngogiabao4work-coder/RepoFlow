import { useState } from 'react'
import {
  Bookmark,
  BookOpen,
  Bot,
  Boxes,
  Check,
  Copy,
  Database,
  ExternalLink,
  GitFork,
  Globe,
  Layers3,
  Monitor,
  Workflow,
  Wrench,
  Image,
  BotMessageSquare,
  SearchCheck,
  Star
} from 'lucide-react'

export const categories = {
  'AI & máy học': Bot,
  'Web & giao diện': Globe,
  'Backend & API': Layers3,
  'Dữ liệu': Database,
  'Tự động hóa': Workflow,
  DevOps: Boxes,
  'Công cụ lập trình': Wrench,
  'Ứng dụng & đồ họa': Monitor,
  Khác: GitFork
}
const fallbacks = {
  openwebui: BotMessageSquare,
  comfyui: Image,
  playwright: SearchCheck,
  automatisch: Workflow
}
export const same = (a, b) => a.id.toLowerCase() === b.id.toLowerCase()
export const url = (repo) => 'https://github.com/' + repo.id
export const repoLink = (item) => '#/repo/' + item.id
export const lessonLink = (lesson) => '#/lesson/' + lesson.key
export const normalize = (value) =>
  value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
export function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('repoflow-' + key)) ?? fallback
  } catch {
    return fallback
  }
}
export function save(key, value) {
  localStorage.setItem('repoflow-' + key, JSON.stringify(value))
}

export async function api(path, body) {
  const res = await fetch(
    '/api/' + path,
    body
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      : {}
  )
  const json = await res.json()
  if (!res.ok) throw Error(json.error || 'Hãy thử lại.')
  return json
}

export function Logo({ repo, size = 26 }) {
  const Icon = fallbacks[repo.icon] || GitFork
  if (repo.icon && !fallbacks[repo.icon])
    return <img className="repo-logo" alt="" width={size} height={size} src={'/brand/' + repo.icon} />
  return <Icon size={size} />
}
export function Stars({ repo }) {
  const n = repo.stars
  if (!Number.isFinite(n)) return null
  return (
    <span className="stars" title={n.toLocaleString('vi-VN') + ' sao trên GitHub'}>
      <Star size={14} />
      {n > 999 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : n}
    </span>
  )
}
export function Language({ name }) {
  if (!name) return null
  return (
    <span className="language">
      <i data-lang={name} />
      {name}
    </span>
  )
}
export function BookmarkButton({ repo, app }) {
  const on = app.saved.includes(repo.id)
  const label = (on ? 'Bỏ lưu ' : 'Lưu ') + repo.name
  return (
    <button
      className={'icon bookmark ' + (on ? 'saved' : '')}
      aria-pressed={on}
      title={label}
      aria-label={label}
      onClick={() => app.bookmark(repo)}
    >
      <Bookmark size={18} fill={on ? 'currentColor' : 'none'} />
    </button>
  )
}
export function External({ href, children, className = 'inline' }) {
  return (
    <a className={className} target="_blank" rel="noopener noreferrer" href={href}>
      {children}
      <ExternalLink size={14} />
    </a>
  )
}
export function AskCodex({ repo, app }) {
  const [fallback, setFallback] = useState('')
  const [copied, setCopied] = useState(false)
  async function copy() {
    let data
    try {
      data = await api('prompt?id=' + encodeURIComponent(repo.id))
      await navigator.clipboard.writeText(data.prompt)
      setCopied(true)
      app.toast('Đã sao chép. Dán vào Codex để yêu cầu bài học.')
      setTimeout(() => setCopied(false), 3500)
    } catch (e) {
      if (data) setFallback(data.prompt)
      else app.toast(e.message)
    }
  }
  return (
    <section className="codex">
      <div>
        <h3>Học sâu hơn với Codex</h3>
        <p>
          Sao chép yêu cầu, thêm điều bạn muốn học rồi gửi trong Codex. Tải lại trang khi bài mới đã sẵn sàng.
        </p>
      </div>
      <button className="btn" onClick={copy}>
        {copied ? <Check /> : <Copy />}
        {copied ? 'Đã sao chép' : 'Sao chép yêu cầu'}
      </button>
      {fallback && <textarea readOnly onFocus={(e) => e.target.select()} value={fallback} />}
    </section>
  )
}
export function Empty({ children, action }) {
  return (
    <div className="empty">
      <BookOpen size={28} />
      <p>{children}</p>
      {action}
    </div>
  )
}
