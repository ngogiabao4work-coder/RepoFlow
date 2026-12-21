import { useState } from 'react'
import { ArrowRight, Download, RotateCcw } from 'lucide-react'
import { External } from './shared'
import workflow from '../public/n8n-don-hang.json'
import './n8n.css'

const nodes = new Map(workflow.nodes.map((node) => [node.name, node]))
const rule = workflow.nodes.find((node) => node.type === 'n8n-nodes-base.if')
const threshold = rule.parameters.conditions.conditions[0].rightValue
const sample = JSON.parse(nodes.get('Đơn mẫu').parameters.jsonOutput)
const money = new Intl.NumberFormat('vi-VN')

// Reproduce the one numeric rule and the two fixed Edit Fields outputs in the sample.
function classify(amount, limit) {
  if (typeof amount !== 'number') return null
  const port = amount >= limit ? 0 : 1
  const target = workflow.connections[rule.name].main[port][0].node
  const fields = JSON.parse(nodes.get(target).parameters.jsonOutput)
  return { port: port === 0 ? 'true' : 'false', target, fields }
}

export function OrderTrace({ step, amount }) {
  const result = classify(amount, threshold)
  const order = { ...sample, tongTien: amount }
  const input = typeof amount === 'number' ? money.format(amount) + 'đ' : JSON.stringify(amount)
  const stage = {
    launch: ['Bộ máy thực thi', 'Chế độ thủ công · Bắt đầu từ Manual Trigger'],
    trigger: ['Manual Trigger', '1 item · Phần JSON ban đầu là {}'],
    order: ['Đơn mẫu · Edit Fields', JSON.stringify(order, null, 2)],
    validate: ['IF · Đầu vào', input + (result ? ' · Kiểu số hợp lệ' : ' · Kiểu văn bản, cần kiểu số')],
    compare: ['IF · Điều kiện', input + ' ≥ ' + money.format(threshold) + 'đ → ' + result?.port],
    priority: ['IF · Đầu ra', 'true → 1 đơn     false → 0 đơn'],
    normal: ['IF · Đầu ra', 'true → 0 đơn     false → 1 đơn'],
    route: ['Bộ máy thực thi', 'IF → ' + result?.target],
    label: ['Edit Fields · Đầu ra', JSON.stringify({ ...order, ...result?.fields }, null, 2)],
    finish: [
      'Kết quả lượt chạy',
      order.maDon + ' · ' + result?.fields.nhom + ' · ' + result?.fields.viecCanLam
    ],
    invalid: ['IF · Sai kiểu', 'Nhận ' + input + ' (chuỗi) · Cần 500000 (số)'],
    halt: ['Bộ máy thực thi', 'Dừng tại IF · 0 đơn được gắn nhãn'],
    failed: ['Đơn mẫu · Sửa trường tongTien', '"500000" → 500000']
  }[step]
  if (!stage) return null
  const atStart = step === 'launch' || step === 'trigger'
  const atInput = step === 'order'
  const atOutput = step === 'label' || step === 'finish'
  const atRule = !atStart && !atInput && !atOutput
  const failed = atRule && !result
  return (
    <div className="order-trace">
      <b>{stage[0]}</b>
      <pre>{stage[1]}</pre>
      <div className="order-map" role="group" aria-label="Vị trí trong workflow mẫu">
        <span className={atStart ? 'current' : ''}>Bắt đầu</span>
        <ArrowRight size={14} />
        <span className={atInput ? 'current' : ''}>Đơn mẫu</span>
        <ArrowRight size={14} />
        <span className={failed ? 'stopped' : atRule ? 'current' : ''}>IF</span>
        <div className="fork">
          {['true', 'false'].map((port, index) => (
            <span key={port} className={atOutput && result?.port === port ? 'current' : ''}>
              <small>{port}</small>
              {index === 0 ? 'Ưu tiên' : 'Thường'}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

const uses = [
  {
    title: 'Học tập',
    goal: 'Nhắc mình trước hạn nộp bài',
    flow: ['Schedule Trigger', 'Google Sheets', 'IF', 'Telegram'],
    description:
      'Mỗi sáng lúc 7 giờ, đọc bảng có tên bài, hạn nộp và trạng thái. Chọn những bài chưa nộp, còn từ 0 đến 24 giờ. Gửi tên bài cùng đường dẫn nộp vào cuộc trò chuyện của bạn.',
    test: 'Tạo hai bài cùng hạn lúc 20 giờ hôm nay, đánh dấu một bài đã nộp. Chạy thử lúc 7 giờ. Chỉ bài còn lại được nhắc. Đặt múi giờ của workflow trùng với lịch học.',
    link: 'https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.scheduletrigger/'
  },
  {
    title: 'GitHub',
    goal: 'Theo dõi bản phát hành của repo đang học',
    flow: ['Schedule Trigger', 'HTTP Request', 'Edit Fields', 'Google Sheets'],
    description:
      'Mỗi tuần, gọi GET https://api.github.com/repos/n8n-io/n8n/releases/latest. Dùng Edit Fields để ghép tên repo với tag_name thành mã phiên bản. Dùng Append or Update Row để lưu mã và đường dẫn html_url vào bảng đọc sau.',
    test: 'Dùng cùng một phản hồi hai lần. Lấy cặp tên repo và tag làm khóa để lần thứ hai không tạo thêm dòng trùng.',
    link: 'https://docs.github.com/en/rest/releases/releases#get-the-latest-release'
  },
  {
    title: 'Bán hàng',
    goal: 'Tiếp nhận đơn từ cửa hàng',
    flow: ['Webhook', 'Edit Fields', 'IF', 'Google Sheets'],
    description:
      'Cửa hàng gửi sự kiện khi có đơn mới. Lấy mã đơn và tổng tiền từ phần body, kiểm tra kiểu số rồi áp dụng quy tắc vừa học. Ghi cả hai nhóm vào bảng bằng Append or Update Row theo mã đơn. Có thể nối thêm Telegram ở nhánh ưu tiên.',
    test: 'Gửi hai lần dữ liệu mẫu DH-07 vào môi trường thử. Kiểm tra bảng chỉ có một dòng cho mã này. Nếu thêm thông báo, kiểm tra riêng cờ đã gửi để tránh báo hai lần.',
    link: 'https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.googlesheets/sheet-operations/'
  },
  {
    title: 'Chi tiêu',
    goal: 'Tổng hợp chi tiêu cuối tuần',
    flow: ['Schedule Trigger', 'Google Sheets', 'Summarize', 'Aggregate', 'Gmail'],
    description:
      'Đọc các khoản của tuần cần xem, nhóm theo danh mục rồi cộng cột số tiền bằng Summarize. Dùng Aggregate gom các tổng vào một bản ghi, sau đó tạo một bản nháp email để so với ngân sách.',
    test: 'Thử hai khoản ăn uống 30.000đ và 50.000đ, một khoản đi lại 20.000đ. Kiểm tra hai tổng 80.000đ và 20.000đ trước khi dùng bảng thật.',
    link: 'https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.summarize/'
  }
]

function Examples() {
  const [selected, setSelected] = useState(0)
  const example = uses[selected]
  return (
    <section className="practice order-uses">
      <h2>Bạn có thể tự động hóa việc gì?</h2>
      <div className="toggle" role="group" aria-label="Ứng dụng thực tế">
        {uses.map((item, index) => (
          <button key={item.title} onClick={() => setSelected(index)} aria-pressed={index === selected}>
            {item.title}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <h3>{example.goal}</h3>
        <ol className="example-flow">
          {example.flow.map((name, index) => (
            <li key={name}>
              {index > 0 && <ArrowRight size={14} />}
              <span>{name}</span>
            </li>
          ))}
        </ol>
        <p>{example.description}</p>
        <p>
          <b>Thử với dữ liệu mẫu. </b>
          {example.test}
        </p>
        <External href={example.link}>Xem hướng dẫn liên quan</External>
      </div>
      <p className="automation-note">
        Để chạy theo lịch hoặc sự kiện, kết nối tài khoản cần dùng, thử từng nút rồi lưu và bật workflow bằng
        Publish trong n8n.
      </p>
    </section>
  )
}

export function OrderLab({ amount }) {
  const [value, setValue] = useState(String(amount))
  const [limit, setLimit] = useState(String(threshold))
  const [asText, setAsText] = useState(typeof amount === 'string')
  const valid = [value, limit].every((input) => /^\d{1,12}$/.test(input))
  const result = valid ? classify(asText ? value : Number(value), Number(limit)) : null
  function reset() {
    setValue(String(amount))
    setLimit(String(threshold))
    setAsText(typeof amount === 'string')
  }
  return (
    <>
      <section className="practice order-lab">
        <h2>Thử đổi số tiền</h2>
        <p>
          RepoFlow mô phỏng quy tắc IF của mẫu ngay trên máy. Thử đổi một chữ số hoặc giữ nguyên giá trị và
          đổi kiểu dữ liệu.
        </p>
        <div className="order-inputs">
          <label>
            Tổng tiền (đ)
            <input
              inputMode="numeric"
              maxLength={12}
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
          </label>
          <label>
            Ngưỡng ưu tiên (đ)
            <input
              inputMode="numeric"
              maxLength={12}
              value={limit}
              onChange={(event) => setLimit(event.target.value)}
            />
          </label>
          <label>
            Kiểu của tổng tiền
            <select
              value={asText ? 'string' : 'number'}
              onChange={(event) => setAsText(event.target.value === 'string')}
            >
              <option value="number">Số</option>
              <option value="string">Văn bản</option>
            </select>
          </label>
          <button className="icon" title="Đặt lại dữ liệu" aria-label="Đặt lại dữ liệu" onClick={reset}>
            <RotateCcw />
          </button>
        </div>
        <output className={'order-outcome' + (result ? '' : ' issue')}>
          {!valid ? (
            'Nhập số tiền bằng chữ số, viết liền và bỏ dấu phân cách.'
          ) : result ? (
            <>
              <b>
                {money.format(value)}đ {result.port === 'true' ? '≥' : '<'} {money.format(limit)}đ →{' '}
                {result.port}
              </b>
              <span>
                {sample.maDon} · {result.fields.nhom} · {result.fields.viecCanLam}
              </span>
            </>
          ) : (
            <>
              <b>Dừng tại IF · Sai kiểu dữ liệu</b>
              <span>{JSON.stringify(value)} là văn bản. Chuyển sang Số để so sánh.</span>
            </>
          )}
        </output>
        <div className="order-download">
          <h3>Chạy mẫu trong n8n</h3>
          <p>
            Tệp mẫu có 5 nút, chạy tay với đơn 500.000đ và chỉ tạo kết quả trong n8n. Trong menu của workflow,
            chọn Import JSON rồi bấm Execute workflow. Mở nút Đơn mẫu để sửa tongTien và xem Output của nhánh
            được chọn.
          </p>
          <a className="btn primary" href="/n8n-don-hang.json" download>
            <Download size={16} />
            Tải workflow mẫu
          </a>
          <External href="https://docs.n8n.io/workflows/export-import/">Hướng dẫn nhập tệp</External>
        </div>
      </section>
      <Examples />
    </>
  )
}
