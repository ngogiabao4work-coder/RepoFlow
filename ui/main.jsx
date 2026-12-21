import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Compass,
  GitBranch,
  History,
  LibraryBig,
  Menu,
  Plus,
  RefreshCw,
  Search,
  X
} from 'lucide-react'
import { api, categories, Empty, read, repoLink, save } from './shared'
import { Library, Lessons, Repo } from './library'
import Lesson from './lesson'
import './style.css'

function parse() {
  const [view = 'home', ...parts] = location.hash.replace(/^#\/?/, '').split('/')
  try {
    return { view: view || 'home', parts: parts.map(decodeURIComponent) }
  } catch {
    return { view: 'home', parts: [] }
  }
}

function Side({ app, view, group, topic, hide, refresh, syncing }) {
  const links = [
    ['home', 'Khám phá', Compass],
    ['lessons', 'Bài học', BookOpen, app.lessons.length],
    ['saved', 'Đã lưu', Bookmark, app.saved.length],
    ['added', 'Đã thêm', LibraryBig],
    ['recent', 'Đã xem gần đây', History]
  ]
  const grouped = Object.keys(categories).filter((g) => app.items.some((x) => x.group === g))
  const date = new Date(app.time)
  return (
    <aside>
      <a className="brand" href="#/home" onClick={hide}>
        <span>
          <GitBranch size={23} />
        </span>
        <div>
          RepoFlow<small>Đơn giản hóa quy trình</small>
        </div>
      </a>
      <nav aria-label="Thư viện">
        {links.map(([key, title, Icon, count]) => (
          <a
            key={key}
            onClick={hide}
            className={key === view || (key === 'lessons' && view === 'lesson') ? 'selected' : ''}
            href={'#/' + key}
          >
            <Icon />
            {title}
            {count > 0 && <small>{count}</small>}
          </a>
        ))}
      </nav>
      <div className="group-nav">
        <h3>Lĩnh vực</h3>
        <nav aria-label="Lĩnh vực">
          {grouped.map((g) => {
            const Icon = categories[g]
            const active = group === g
            const topics = [...new Set(app.items.filter((x) => x.group === g).map((x) => x.topic))]
            const href = '#/group/' + encodeURIComponent(g)
            return (
              <div key={g}>
                <a
                  href={active && !topic ? '#/home' : href}
                  className={active ? 'selected' : ''}
                  onClick={hide}
                >
                  <Icon />
                  {g}
                  {active ? <ChevronDown /> : <ChevronRight />}
                </a>
                {active && (
                  <div className="subnav">
                    {topics.map((name) => (
                      <a
                        key={name}
                        className={name === topic ? 'on' : ''}
                        href={href + '/' + encodeURIComponent(name)}
                        onClick={hide}
                      >
                        {name}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>
      </div>
      <div className="sync">
        <img src="/brand/github" width="21" height="21" alt="" />
        <div>
          <b>Dữ liệu GitHub</b>
          <small title={date.toLocaleString('vi-VN')}>Cập nhật {date.toLocaleDateString('vi-VN')}</small>
        </div>
        <button
          className="icon"
          title="Cập nhật số sao từ GitHub"
          aria-label="Cập nhật số sao từ GitHub"
          disabled={syncing}
          onClick={refresh}
        >
          <RefreshCw className={syncing ? 'spin' : ''} size={16} />
        </button>
      </div>
    </aside>
  )
}

function AddDialog({ close, submit, preset }) {
  const dialog = useRef()
  const [value, setValue] = useState(preset)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    dialog.current.showModal()
  }, [])
  async function send(e) {
    e.preventDefault()
    setBusy(true)
    try {
      await submit(value, true)
      close()
    } catch (e) {
      setBusy(false)
      setError(e.message)
    }
  }
  return (
    <dialog ref={dialog} onCancel={close} aria-label="Thêm repo GitHub">
      <div className="section-bar">
        <h2>Thêm repo GitHub</h2>
        <button aria-label="Đóng" className="icon" onClick={close}>
          <X />
        </button>
      </div>
      <p>
        Dán link repo công khai để lưu vào thư viện. Bạn có thể gửi yêu cầu phân tích cho Codex từ trang của
        repo.
      </p>
      <form onSubmit={send}>
        <label>
          Đường dẫn GitHub
          <input
            required
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="https://github.com/owner/repo"
          />
        </label>
        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}
        <button disabled={busy} className="btn primary">
          {busy ? 'Đang tìm repo…' : 'Thêm vào thư viện'}
        </button>
      </form>
    </dialog>
  )
}

function App() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [route, setRoute] = useState(parse)
  const [search, setSearch] = useState(['search', 'github'].includes(route.view) ? route.parts[0] || '' : '')
  const [saved, setSaved] = useState(() => read('saved', []))
  const [added, setAdded] = useState(() => read('added', []))
  const [recent, setRecent] = useState(() => read('recent', []))
  const [progress, setProgress] = useState(() => read('progress', {}))
  const [modal, setModal] = useState(null)
  const [notice, setNotice] = useState('')
  const [menu, setMenu] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [adding, setAdding] = useState(false)
  const field = useRef()
  const timer = useRef()
  const { view, parts } = route
  const group = view === 'group' ? parts[0] : null
  const topic = group ? parts[1] : null
  const lesson = view === 'lesson' ? data?.lessons.find((l) => l.key === parts[0]) : null
  const repo = data?.items.find(
    (item) => item.id.toLowerCase() === (lesson?.id || parts.join('/')).toLowerCase()
  )
  const online = view === 'github' && search === parts[0]
  const activeView = search && !online ? 'search' : view
  function toast(message) {
    clearTimeout(timer.current)
    setNotice(message)
    timer.current = setTimeout(() => setNotice(''), 3800)
  }
  async function load() {
    setData(await api('library'))
  }
  useEffect(() => {
    load().catch((e) => setError(e.message))
    function change() {
      const next = parse()
      setRoute(next)
      setSearch(['search', 'github'].includes(next.view) ? next.parts[0] || '' : '')
      setMenu(false)
      window.scrollTo(0, 0)
    }
    function keys(e) {
      if (
        e.key === '/' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        field.current.focus()
      }
      if (e.key === 'Escape') setMenu(false)
    }
    window.addEventListener('hashchange', change)
    window.addEventListener('keydown', keys)
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('keydown', keys)
    }
  }, [])
  useEffect(() => {
    if (!repo || !['repo', 'lesson'].includes(view)) return
    const list = [repo.id, ...read('recent', []).filter((id) => id !== repo.id)].slice(0, 50)
    setRecent(list)
    save('recent', list)
    document.title = (lesson?.title || repo.name) + ' · RepoFlow'
    return () => {
      document.title = 'RepoFlow · Đơn giản hóa quy trình'
    }
  }, [repo?.id, view, lesson?.key])
  async function refresh() {
    setSyncing(true)
    try {
      const info = await api('refresh', {})
      await load()
      toast(
        info.cached
          ? 'Số sao đã được cập nhật trong 15 phút qua.'
          : 'Đã cập nhật ' + info.updated + ' repo từ GitHub.'
      )
    } catch (e) {
      toast(e.message)
    } finally {
      setSyncing(false)
    }
  }
  async function add(id, raise = false) {
    setAdding(true)
    try {
      const project = await api('add', { id })
      await load()
      const next = [project.id, ...added.filter((x) => x !== project.id)]
      setAdded(next)
      save('added', next)
      setSearch('')
      location.hash = repoLink(project)
    } catch (e) {
      if (raise) throw e
      toast(e.message)
      return null
    } finally {
      setAdding(false)
    }
  }
  async function bookmark(item) {
    const on = saved.includes(item.id)
    if (!on && !data.items.some((x) => x.id === item.id)) {
      try {
        await api('add', { id: item.id })
        await load()
      } catch (e) {
        toast(e.message)
        return
      }
    }
    const next = on ? saved.filter((x) => x !== item.id) : [item.id, ...saved]
    setSaved(next)
    save('saved', next)
    toast((on ? 'Đã bỏ lưu ' : 'Đã lưu ') + item.name)
  }
  function track(key, state) {
    const next = { ...progress, [key]: { ...progress[key], ...state } }
    setProgress(next)
    save('progress', next)
  }
  const isLink = /^(https:\/\/github\.com\/|[\w.-]+\/[\w.-]+$)/i.test(search.trim())
  function submit(e) {
    e.preventDefault()
    if (isLink) add(search.trim())
    else if (search.trim().length > 1) {
      const next = '#/github/' + encodeURIComponent(search.trim())
      if (location.hash === next) setSearch(search.trim())
      else location.hash = next
    }
  }
  function clearSearch() {
    setSearch('')
    if (['search', 'github'].includes(view)) location.hash = '#/home'
  }
  if (error)
    return (
      <Empty
        action={
          <button className="btn" onClick={() => location.reload()}>
            Thử lại
          </button>
        }
      >
        {error}
      </Empty>
    )
  if (!data) return <div className="loading">Đang mở thư viện…</div>
  const app = { ...data, saved, added, recent, progress, bookmark, track, toast, add }
  function content() {
    if (!search) {
      if (view === 'lessons') return <Lessons app={app} />
      if (view === 'repo' && repo) return <Repo key={repo.id} app={app} repo={repo} />
      if (view === 'lesson' && lesson) return <Lesson app={app} key={lesson.key} lesson={lesson} />
      if (view === 'lesson' || view === 'repo')
        return <Empty action={<a href="#/home">Khám phá</a>}>Không tìm thấy nội dung này.</Empty>
    }
    if (isLink)
      return (
        <Empty
          action={
            <button className="btn primary" disabled={adding} onClick={submit}>
              Mở repo
            </button>
          }
        >
          {search}
        </Empty>
      )
    return (
      <Library
        key={[activeView, group, topic, online ? search : ''].join(':')}
        app={app}
        view={activeView}
        group={search ? '' : group}
        topic={topic}
        query={search}
        online={online}
      />
    )
  }
  return (
    <div className={'shell ' + (menu ? 'expanded' : '')}>
      {menu && <button className="veil" aria-label="Đóng menu" onClick={() => setMenu(false)} />}
      <Side
        {...{ app, view: activeView, group, topic, refresh, syncing }}
        hide={() => {
          setMenu(false)
          setSearch('')
        }}
      />
      <main>
        <header>
          <div className="header-inner">
            <button className="icon mobile" aria-label="Mở menu" onClick={() => setMenu(true)}>
              <Menu />
            </button>
            <form className="search" onSubmit={submit}>
              <Search size={18} />
              <input
                ref={field}
                aria-label="Tìm repo"
                placeholder="Tìm repo, chủ đề hoặc dán link GitHub…"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  window.scrollTo(0, 0)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') clearSearch()
                }}
              />
              {search ? (
                <button className="icon" type="button" aria-label="Xóa tìm kiếm" onClick={clearSearch}>
                  <X size={16} />
                </button>
              ) : (
                <kbd>/</kbd>
              )}
            </form>
            <button
              aria-label="Thêm repo"
              className="btn primary add"
              onClick={() => setModal(isLink ? search : '')}
            >
              <Plus />
              <span>Thêm repo</span>
            </button>
          </div>
        </header>
        <div className="content">{content()}</div>
      </main>
      {modal !== null && <AddDialog preset={modal} submit={add} close={() => setModal(null)} />}
      {(notice || adding) && (
        <div className="toast" role="status">
          {adding ? 'Đang mở repo…' : notice}
        </div>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)
