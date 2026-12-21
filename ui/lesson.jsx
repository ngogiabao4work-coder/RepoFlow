import { useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  CodeXml,
  FileCode2,
  GraduationCap,
  Lightbulb,
  RotateCcw
} from 'lucide-react'
import Trial, { Fuzzy } from './trial'
import { OrderLab, OrderTrace } from './n8n'
import { api, AskCodex, BookmarkButton, External, Logo, repoLink, same, url } from './shared'

export default function Lesson({ app, lesson }) {
  const { title, steps, scenarios, intro, takeaway, lab, quiz, key } = lesson
  const repo = app.items.find((x) => same(x, lesson))
  const previous = app.progress[key] || {}
  const [branch, setBranch] = useState(scenarios[previous.branch] ? previous.branch : 0)
  const scenario = scenarios[branch]
  const [index, setIndex] = useState(scenario.path[previous.index] ? previous.index : 0)
  const [busy, setBusy] = useState(false)
  const [choice, setChoice] = useState(previous.done ? quiz.answer : null)
  const stepKey = scenario.path[index]
  const current = steps[stepKey]
  const sourceUrl =
    url(repo) +
    '/blob/' +
    lesson.commit +
    '/' +
    current.file.split('/').map(encodeURIComponent).join('/') +
    '#L' +
    current.line
  const last = index === scenario.path.length - 1
  const answered = choice !== null
  function move(next, route = branch) {
    setBranch(route)
    setIndex(next)
    app.track(key, { branch: route, index: next })
  }
  function change(i) {
    if (i === branch) return
    const split = scenarios[i].path.findIndex((id, n) => id !== scenario.path[n])
    move(split < 0 ? 0 : Math.max(0, split - 1), i)
  }
  async function openCode(target) {
    setBusy(true)
    try {
      await api('open', { lesson: key, step: target })
      app.toast('Đã gửi tới VS Code · ' + steps[target].file + ' dòng ' + steps[target].line)
    } catch (e) {
      app.toast(e.message)
    } finally {
      setBusy(false)
    }
  }
  function answer(i) {
    setChoice(i)
    if (i === quiz.answer) app.track(key, { done: true, branch, index })
  }
  return (
    <article className="detail lesson">
      <div className="crumb">
        <a href="#/lessons">Bài học</a>
        <ChevronRight />
        <a href={repoLink(repo)}>
          <Logo repo={repo} size={18} />
          {repo.name}
        </a>
        <div className="spacer" />
        <BookmarkButton app={app} repo={repo} />
      </div>
      <h1>{title}</h1>
      <p className="summary">{intro}</p>
      <div className="branch">
        <b>Thử tình huống</b>
        <div className="toggle">
          {scenarios.map((item, i) => (
            <button key={i} onClick={() => change(i)} aria-pressed={i === branch}>
              {item.name}
            </button>
          ))}
        </div>
      </div>
      <Trial key={branch} name={key} branch={branch} />
      {key === 'n8n' && (
        <div className="order-guide">
          <span>5 nút trong mẫu, kèm các bước n8n xử lý bên trong.</span>
          <button className="inline" onClick={() => document.querySelector('.order-lab').scrollIntoView()}>
            Mô phỏng đơn
          </button>
          <button className="inline" onClick={() => document.querySelector('.order-uses').scrollIntoView()}>
            Ứng dụng thực tế
          </button>
        </div>
      )}
      <section className="walk">
        <div className="flow">
          <span className="endpoint">{scenario.input}</span>
          {scenario.path.map((id, i) => (
            <div key={id + i} className={'node ' + (i === index ? 'active' : i < index ? 'past' : '')}>
              <ArrowDown size={16} />
              <div className="node-actions">
                <button aria-current={i === index ? 'step' : undefined} onClick={() => move(i)}>
                  <span>{i + 1}</span>
                  {steps[id].label}
                </button>
                <button
                  className="go-code"
                  aria-label={'Mở bước ' + (i + 1) + ' trong VS Code'}
                  title="Mở bước này trong VS Code"
                  disabled={busy}
                  onClick={() => {
                    move(i)
                    openCode(id)
                  }}
                >
                  <CodeXml size={15} />
                </button>
              </div>
            </div>
          ))}
          <ArrowDown size={16} />
          <span className="endpoint">{scenario.output}</span>
        </div>
        <div className="explain" aria-live="polite">
          <div className="step-count">
            Bước {index + 1} / {scenario.path.length}
          </div>
          <h2>{current.label}</h2>
          <p>{current.detail}</p>
          <div className="output">
            <b>
              <ArrowRight size={16} />
              Kết quả
            </b>
            <p>{current.output}</p>
          </div>
          {key === 'n8n' && <OrderTrace step={stepKey} amount={scenario.amount} />}
          <div className="move">
            <button className="btn" disabled={index === 0} onClick={() => move(index - 1)}>
              <ArrowLeft />
              Trước
            </button>
            {last ? (
              <a
                className="btn primary"
                href="#practice"
                onClick={(e) => {
                  e.preventDefault()
                  document.getElementById('practice').scrollIntoView({ block: 'start' })
                }}
              >
                Tự kiểm tra
                <ArrowDown />
              </a>
            ) : (
              <button className="btn primary" onClick={() => move(index + 1)}>
                Bước tiếp
                <ArrowRight />
              </button>
            )}
          </div>
          <div className="source">
            <External href={sourceUrl}>
              <FileCode2 size={16} />
              {current.file}:{current.line}
            </External>
            <button className="inline" disabled={busy} onClick={() => openCode(stepKey)}>
              <CodeXml size={17} />
              {busy ? 'Đang mở…' : 'Mở trong VS Code'}
            </button>
          </div>
        </div>
      </section>
      <div className="note">
        <Lightbulb size={21} />
        <p>{takeaway}</p>
      </div>
      {key === 'fuse' && <Fuzzy key={branch} branch={branch} />}
      {key === 'n8n' && <OrderLab key={branch} amount={scenario.amount} />}
      <section className="practice" id="practice">
        <h2>
          <GraduationCap />
          Tự kiểm tra
        </h2>
        <h3>{quiz.question}</h3>
        <div className="answers">
          {quiz.choices.map((option, i) => (
            <button
              key={option}
              onClick={() => answer(i)}
              aria-pressed={choice === i}
              className={choice === i ? (choice === quiz.answer ? 'right' : 'wrong') : ''}
            >
              <span>{String.fromCharCode(65 + i)}</span>
              {option}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          {answered && (
            <div className="feedback">
              <b>{choice === quiz.answer ? 'Chính xác!' : 'Thử lại nhé.'}</b> {quiz.why}
              <button className="inline" onClick={() => setChoice(null)}>
                <RotateCcw size={14} />
                Làm lại
              </button>
            </div>
          )}
        </div>
        <h3>Áp dụng vào dự án của bạn</h3>
        <p>{lab}</p>
        <External href={url(repo) + '/tree/' + lesson.commit}>
          Xem mã nguồn · {lesson.commit.slice(0, 7)}
        </External>
      </section>
      <AskCodex app={app} repo={repo} />
    </article>
  )
}
