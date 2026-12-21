import { useState } from 'react'
import { Play, RotateCcw } from 'lucide-react'
import Fuse from 'fuse.js'
import axios from 'axios'
import { createStore } from 'zustand/vanilla'

const names = ['express', 'axios', 'requests', 'flask', 'fuse', 'zustand']
async function runExample(name, branch) {
  if (name === 'express') {
    const res = await fetch(branch ? '/example/book' : '/example/books')
    return {
      status: res.status,
      text: res.ok ? JSON.stringify(await res.json()) : 'Đường dẫn không tồn tại.'
    }
  }
  if (name === 'axios') {
    try {
      const response = await axios.get(branch ? '/example/users/99' : '/example/users/7', { adapter: 'xhr' })
      return { status: response.status, text: 'Tên hồ sơ · ' + response.data.name }
    } catch (err) {
      if (!err.response) throw err
      return { status: err.response.status, text: err.response.data.message }
    }
  }
  if (name === 'zustand') {
    const store = createStore(() => ({ owner: 'An', count: 2 }))
    let messages = 0
    store.subscribe(() => {
      messages++
    })
    store.setState((old) => (branch ? old : { count: old.count + 1 }))
    return {
      text: 'Giỏ của An có ' + store.getState().count + ' cuốn · ' + messages + ' lần báo cho bộ đếm.'
    }
  }
  const res = await fetch('/example/python', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, branch })
  })
  const value = await res.json()
  if (!res.ok) throw Error(value.error)
  return value
}

export function Fuzzy({ branch }) {
  const initial = branch ? 0.1 : 0.3
  const [query, setQuery] = useState('laptp')
  const [threshold, setThreshold] = useState(initial)
  const list = ['laptop', 'tablet', 'mouse']
  const engine = new Fuse(list, { includeScore: true, threshold, ignoreLocation: true })
  const matches = engine.search(query.trim())
  return (
    <section className="fuzzy-experiment">
      <h2>Thử tìm theo cách của bạn</h2>
      <p>
        Đổi từ khóa hoặc kéo thanh ngưỡng để tìm trong danh sách laptop, tablet và mouse. So sánh kết quả bên
        dưới với hai tình huống mẫu ở trên.
      </p>
      <div className="trial fuzzy">
        <label>
          Từ khóa
          <input maxLength={30} value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label>
          Ngưỡng {threshold.toFixed(1).replace('.', ',')}
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
          />
        </label>
        <button
          className="icon"
          title="Đặt lại ví dụ"
          aria-label="Đặt lại ví dụ"
          onClick={() => {
            setThreshold(initial)
            setQuery('laptp')
          }}
        >
          <RotateCcw />
        </button>
        <output>
          {matches.length
            ? matches
                .map(
                  (hit) =>
                    hit.item + ' · điểm ' + hit.score.toLocaleString('vi-VN', { maximumFractionDigits: 2 })
                )
                .join('   /   ')
            : 'Không có kết quả'}
        </output>
      </div>
    </section>
  )
}

export default function Trial({ name, branch }) {
  const [result, setResult] = useState(null)
  const [running, setRunning] = useState(false)
  if (!names.includes(name)) return null
  if (name === 'fuse') return null
  async function run() {
    setRunning(true)
    try {
      setResult(await runExample(name, branch))
    } catch (e) {
      setResult({ text: e.message })
    } finally {
      setRunning(false)
    }
  }
  return (
    <div className="trial">
      <button className="btn small" onClick={run} disabled={running}>
        <Play size={14} />
        {running ? 'Đang chạy…' : result ? 'Chạy lại' : 'Chạy thử'}
      </button>
      <output>
        {result ? (
          <>
            {result.status && <strong>HTTP {result.status} · </strong>}
            {result.text}
          </>
        ) : name === 'requests' ? (
          'Dùng dữ liệu GitHub đã lưu trên máy.'
        ) : (
          'Chạy tình huống đã chọn ngay trên máy.'
        )}
      </output>
    </div>
  )
}
