import { useEffect, useState } from 'react'
import {
  ArrowDownUp,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  FileText,
  Globe2,
  Layers,
  ListFilter,
  MousePointer2,
  NotebookPen,
  Search,
  ShoppingBasket,
  Workflow
} from 'lucide-react'
import {
  api,
  AskCodex,
  BookmarkButton,
  Empty,
  External,
  Language,
  lessonLink,
  Logo,
  normalize,
  repoLink,
  same,
  Stars,
  url
} from './shared'

const githubTopics = {
  'AI & máy học': 'machine-learning',
  'Web & giao diện': 'frontend',
  'Backend & API': 'backend',
  'Dữ liệu': 'data-science',
  'Tự động hóa': 'automation',
  DevOps: 'devops',
  'Công cụ lập trình': 'developer-tools',
  'Ứng dụng & đồ họa': 'graphics',
  'Mô hình AI': 'llm',
  'Ứng dụng AI': 'generative-ai',
  'Huấn luyện': 'deep-learning',
  'Thư viện UI': 'ui-components',
  'Ứng dụng web': 'web-framework',
  'Kiểu dáng': 'css',
  'Trạng thái': 'state-management',
  'Máy chủ web': 'web-framework',
  'Gọi API': 'http-client',
  'Thời gian thực': 'websocket',
  'Cơ sở dữ liệu': 'database',
  'Phân tích': 'data-analysis',
  'Tìm kiếm': 'search-engine',
  'Trực quan hóa': 'data-visualization',
  'Quy trình': 'workflow-automation',
  'Trình duyệt': 'browser-automation',
  'Nhà thông minh': 'home-automation',
  'Hạ tầng': 'infrastructure',
  'Giám sát': 'monitoring',
  'Soạn thảo': 'text-editor',
  'Ngôn ngữ': 'programming-language',
  'Phiên bản': 'version-control',
  'Đa nền tảng': 'cross-platform',
  'Đồ họa': 'graphics'
}

export function Cover({ lesson, app }) {
  const repo = app.items.find((item) => same(item, lesson))
  const progress = app.progress[lesson.key]
  const variant = ['express', 'requests', 'fuse', 'zustand', 'flask', 'axios'].indexOf(lesson.key)
  const style = variant < 0 ? 0 : variant
  const Art = [Workflow, Globe2, Search, ShoppingBasket, Layers, MousePointer2][style]
  return (
    <a href={lessonLink(lesson)} className={'cover theme' + style}>
      <span className="author">
        <Logo repo={repo} size={21} />
        {repo.name}
      </span>
      <strong>{lesson.title}</strong>
      <span className="cover-footer">
        {progress?.done ? (
          <>
            <CircleCheck />
            Đã hoàn thành
          </>
        ) : (
          <>
            {progress ? 'Học tiếp' : lesson.scenarios[0].path.length + ' bước'} <ArrowRight />
          </>
        )}
      </span>
      <span aria-hidden="true" className="art">
        <span className="sheet behind" />
        <span className="sheet">
          <Art />
        </span>
        <span className="pin">
          <ArrowUpRight />
        </span>
      </span>
    </a>
  )
}

export function Lessons({ app, featured = false }) {
  const [offset, setOffset] = useState(0)
  const lessons = app.lessons
  const selected = featured ? lessons.slice(offset, offset + 3) : lessons
  return (
    <section className="lessons">
      <div className="section-bar">
        {featured ? <h2>Học qua ví dụ</h2> : <h1>Bài học của bạn</h1>}
        {featured && lessons.length > 3 && (
          <div className="paging">
            <a className="inline" href="#/lessons">
              Tất cả bài học
            </a>
            <button
              className="icon"
              disabled={offset === 0}
              onClick={() => setOffset(Math.max(0, offset - 3))}
              aria-label="Bài trước"
            >
              <ChevronLeft />
            </button>
            <button
              className="icon"
              disabled={offset + 3 >= lessons.length}
              onClick={() => setOffset(offset + 3)}
              aria-label="Bài sau"
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      <div className={'covers ' + (featured ? 'featured' : '')}>
        {selected.map((lesson) => (
          <Cover key={lesson.key} {...{ app, lesson }} />
        ))}
      </div>
    </section>
  )
}

function Select({ value, onChange, label, children, icon: Icon }) {
  return (
    <label className="select">
      <Icon size={15} />
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
      <ChevronDown size={14} />
    </label>
  )
}

export function Library({ app, view, group, topic, query, online }) {
  const [lang, setLang] = useState('')
  const [sort, setSort] = useState('stars')
  const [guided, setGuided] = useState(false)
  const [result, setResult] = useState(null)
  const [failure, setFailure] = useState('')
  const keyword = query.trim()
  useEffect(() => {
    if (!online) return
    let active = true
    api('github?q=' + encodeURIComponent(keyword))
      .then((data) => {
        if (active) setResult(data)
      })
      .catch((e) => {
        if (active) setFailure(e.message)
      })
    return () => {
      active = false
    }
  }, [online, keyword])
  const home = view === 'home' && !keyword
  const heading = online
    ? 'Kết quả từ GitHub'
    : keyword
      ? 'Kết quả tìm kiếm'
      : group ||
        { saved: 'Repo đã lưu', added: 'Repo đã thêm', recent: 'Đã xem gần đây' }[view] ||
        'Thư viện repo'
  const topics = [...new Set(app.items.filter((item) => item.group === group).map((item) => item.topic))]
  const matches = online
    ? (result || []).map((x) => app.items.find((project) => same(x, project)) || x)
    : app.items.filter((repo) => {
        if (keyword)
          return normalize(
            [
              repo.name,
              repo.id,
              repo.description,
              repo.group,
              repo.topic,
              repo.language,
              repo.learn,
              ...(repo.tags || [])
            ].join(' ')
          ).includes(normalize(keyword))
        if (view === 'saved') return app.saved.includes(repo.id)
        if (view === 'added') return app.added.includes(repo.id) || repo.external
        if (view === 'recent') return app.recent.includes(repo.id)
        return (!group || repo.group === group) && (!topic || repo.topic === topic)
      })
  const languages = [...new Set(matches.map((r) => r.language).filter(Boolean))].sort()
  const lessonFor = (item) => app.lessons.find((lesson) => same(item, lesson))
  const shown = matches.filter((repo) => (!lang || repo.language === lang) && (!guided || lessonFor(repo)))
  if (view === 'recent' && !keyword) shown.sort((a, b) => app.recent.indexOf(a.id) - app.recent.indexOf(b.id))
  else if (sort === 'stars') shown.sort((a, b) => (b.stars || 0) - (a.stars || 0))
  else shown.sort((a, b) => a.name.localeCompare(b.name))
  const githubSearch = '#/github/' + encodeURIComponent(keyword)
  const moreTopic = githubTopics[topic] || githubTopics[group]
  const isLoading = online && !result && !failure
  return (
    <>
      {home && <Lessons app={app} featured />}
      <section className="library">
        <div className="section-bar">
          <h1>
            {heading} <span className="count">{shown.length}</span>
          </h1>
          <div className="filters">
            <button
              title="Chỉ hiện repo có bài học"
              aria-pressed={guided}
              onClick={() => setGuided(!guided)}
              className="btn small"
            >
              <BookOpen />
              Có bài học
            </button>
            <Select value={lang} onChange={setLang} label="Ngôn ngữ" icon={ListFilter}>
              <option value="">Ngôn ngữ</option>
              {languages.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </Select>
            {view !== 'recent' && (
              <Select value={sort} onChange={setSort} label="Sắp xếp" icon={ArrowDownUp}>
                <option value="stars">Nhiều sao nhất</option>
                <option value="name">Tên A – Z</option>
              </Select>
            )}
          </div>
        </div>
        {group && !keyword && (
          <div className="topics">
            <a className={!topic ? 'chosen' : ''} href={'#/group/' + encodeURIComponent(group)}>
              Tất cả
            </a>
            {topics.map((t) => (
              <a
                key={t}
                className={topic === t ? 'chosen' : ''}
                href={'#/group/' + encodeURIComponent(group) + '/' + encodeURIComponent(t)}
              >
                {t}
              </a>
            ))}
          </div>
        )}
        {keyword && (
          <div className="search-note">
            <span>“{keyword}”</span>
            {online ? (
              <a href={'#/search/' + encodeURIComponent(keyword)} className="inline">
                Tìm trong thư viện
              </a>
            ) : (
              keyword.length > 1 && (
                <a href={githubSearch} className="inline">
                  Tìm thêm trên GitHub <ArrowUpRight size={15} />
                </a>
              )
            )}
          </div>
        )}
        {isLoading ? (
          <div className="loading">Đang tìm trên GitHub…</div>
        ) : shown.length ? (
          <div className="repo-list">
            <div className="repo-line headings">
              <span>Repository</span>
              <span>Chủ đề</span>
              <span>Ngôn ngữ</span>
              <span>Số sao</span>
              <span />
            </div>
            {shown.map((item) => {
              const lesson = lessonFor(item)
              const known = app.items.some((x) => same(x, item))
              function choose(event) {
                if (known) return
                event.preventDefault()
                app.add(item.id)
              }
              return (
                <div className="repo-line row" key={item.id}>
                  <div className="repo-main">
                    <span className="logo-wrap">
                      <Logo repo={item} size={26} />
                    </span>
                    <div className="repo-copy">
                      <a className="row-link" href={repoLink(item)} onClick={choose}>
                        <b>{item.name}</b>
                        <span className="owner">{item.id.split('/')[0]}</span>
                      </a>
                      <p>{item.description}</p>
                    </div>
                  </div>
                  <div className="topic">
                    {item.topic}
                    {lesson && (
                      <a className="lesson-shortcut" href={lessonLink(lesson)}>
                        <BookOpen size={14} />
                        Học ngay
                      </a>
                    )}
                  </div>
                  <Language name={item.language || 'Khác'} />
                  <Stars repo={item} />
                  <BookmarkButton app={app} repo={item} />
                </div>
              )
            })}
          </div>
        ) : (
          <Empty
            action={
              failure ? (
                <button className="btn" onClick={() => location.reload()}>
                  Thử lại
                </button>
              ) : (
                <a
                  className="inline"
                  href="#/home"
                  onClick={() => {
                    setLang('')
                    setGuided(false)
                  }}
                >
                  Khám phá repo <ArrowRight size={15} />
                </a>
              )
            }
          >
            {failure ||
              (guided || lang
                ? 'Thử đổi ngôn ngữ hoặc bỏ lọc bài học.'
                : view === 'saved'
                  ? 'Bấm biểu tượng đánh dấu cạnh repo để lưu vào đây.'
                  : view === 'added'
                    ? 'Dùng nút Thêm repo để nhập link GitHub.'
                    : view === 'recent'
                      ? 'Các repo bạn mở sẽ xuất hiện ở đây.'
                      : 'Chưa tìm thấy repo phù hợp.')}
          </Empty>
        )}
        {moreTopic && !keyword && (
          <div className="github-more">
            <a className="btn" href={'#/github/' + encodeURIComponent('topic:' + moreTopic)}>
              <img src="/brand/github" alt="" />
              Tìm thêm trên GitHub
              <ArrowUpRight />
            </a>
          </div>
        )}
      </section>
    </>
  )
}

export function Repo({ app, repo }) {
  const lessons = app.lessons.filter((l) => same(l, repo))
  const [done, setDone] = useState(false)
  return (
    <div className="detail">
      <div className="crumb">
        <a href="#/home">Thư viện</a>
        <ChevronRight />
        <a href={'#/group/' + encodeURIComponent(repo.group)}>{repo.group}</a>
        <ChevronRight />
        {repo.topic}
      </div>
      <div className="project-title">
        <Logo repo={repo} size={44} />
        <div>
          <h1>{repo.name}</h1>
          <span>{repo.id}</span>
        </div>
        <div className="spacer" />
        <BookmarkButton repo={repo} app={app} />
        <External href={url(repo)} className="btn">
          GitHub
        </External>
      </div>
      <p className="summary">{repo.description}</p>
      <div className="repo-facts">
        <Language name={repo.language} />
        <Stars repo={repo} />
        <External href={url(repo) + '#readme'}>Đọc README</External>
      </div>
      {lessons.length > 0 && (
        <div className="repo-lessons">
          {lessons.map((l) => (
            <a key={l.key} href={lessonLink(l)} className="start">
              <span>
                <BookOpen size={19} />
                Bài học tương tác
              </span>
              <h2>{l.title}</h2>
              <p>{l.intro}</p>
              <b>
                {app.progress[l.key] ? 'Học tiếp' : 'Xem luồng xử lý'}
                <ArrowRight size={17} />
              </b>
            </a>
          ))}
        </div>
      )}
      {repo.learn ? (
        <div className="experiment">
          <h2>
            <NotebookPen size={20} />
            Thử áp dụng
          </h2>
          <h3>{repo.learn}</h3>
          <p>{repo.exercise}</p>
          <button className="inline" onClick={() => setDone(!done)}>
            {done ? 'Ẩn câu hỏi gợi ý' : 'Cách tự kiểm tra'} <ChevronDown size={15} />
          </button>
          {done && (
            <p>
              Thay đổi một đầu vào rồi dự đoán kết quả trước khi thử. So sánh kết quả thực tế với điều bạn
              đoán. Bước nào của {repo.name} giải thích sự khác biệt?
            </p>
          )}
        </div>
      ) : (
        <div className="experiment">
          <h2>
            <FileText size={20} />
            Bắt đầu từ README
          </h2>
          <p>
            Tìm ví dụ nhỏ nhất trong phần Usage hoặc Quickstart. Ghi lại thông tin bạn cần cung cấp và kết quả
            mà ví dụ trả về. Chọn một thao tác trong đó để nhờ Codex giải thích.
          </p>
          <div className="topics">
            {repo.tags?.map((tag) => (
              <a key={tag} href={'#/github/' + encodeURIComponent('topic:' + tag)}>
                {tag}
              </a>
            ))}
          </div>
        </div>
      )}
      <AskCodex repo={repo} app={app} />
    </div>
  )
}
