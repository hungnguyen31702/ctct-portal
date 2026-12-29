'use client'
import { useEffect, useState } from 'react'
import { date, endpoint, send, states, type Ticket } from './shared'
import './inbox.css'
export function Inbox() {
  const [rows, set] = useState<Ticket[]>([]),
    [filter, choose] = useState(-1),
    [msg, note] = useState('Đang tải…'),
    [busy, wait] = useState(false)
  async function load() {
    const r = await fetch(endpoint, { cache: 'no-store' })
    if (!r.ok) throw new Error('Không tải được hòm thư. Kiểm tra quyền và đăng nhập lại.')
    set(await r.json())
  }
  useEffect(() => {
    load()
      .then(() => note(''))
      .catch((e) => note(e.message))
  }, [])
  return (
    <div className="inbox36">
      <small>LỮ ĐOÀN 283　 /　 KIỂM DUYỆT</small>
      <h1>Hòm thư hỏi – đáp</h1>
      <p>
        Thư gốc và tệp đính kèm chỉ dành cho cán bộ xử lý. Hãy kiểm tra tệp bằng công cụ bảo vệ của
        đơn vị trước khi mở.
      </p>
      <nav>
        {['Tất cả', ...states].map((s, i) => (
          <button key={s} aria-pressed={filter === i - 1} onClick={() => choose(i - 1)}>
            {s} ({rows.filter((r) => !i || r.status === i - 1).length})
          </button>
        ))}
      </nav>
      <div role="status">{msg}</div>
      {rows
        .filter((r) => filter === -1 || r.status === filter)
        .map((r) => (
          <details key={r.id + r.revision}>
            <summary>
              {r.title}　·　{r.category}　·　{date(r.created)}　
              <b>
                {states[r.status]}
                {r.visible ? ' · Đã đăng' : ''}
              </b>
            </summary>
            <div>
              <b>{r.sender || 'Giấu tên'}</b>
              {r.contact && <p>Liên hệ nội bộ · {r.contact}</p>}
              <p>{r.body}</p>
              {r.ext && (
                <a href={endpoint + '?file=' + r.id} download>
                  Tải tệp đính kèm ({r.ext.toUpperCase()})
                </a>
              )}
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                const data = new FormData(e.currentTarget)
                if (
                  data.has('visible') &&
                  !confirm(
                    'Đã bỏ thông tin nhận diện và kiểm tra nội dung? Câu hỏi biên tập, cơ quan và câu trả lời chung sẽ hiển thị với mọi người truy cập trang.',
                  )
                )
                  return
                wait(true)
                try {
                  await send(data)
                  await load()
                  note('Đã lưu phản hồi.')
                } catch (e) {
                  alert((e as Error).message)
                } finally {
                  wait(false)
                }
              }}
            >
              <input type="hidden" name="op" value="edit" />
              <input type="hidden" name="id" value={r.id} />
              <input type="hidden" name="revision" value={r.revision} />
              <label>
                Trạng thái
                <select name="status" defaultValue={r.status}>
                  {states.map((s, i) => (
                    <option key={s} value={i}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Phản hồi riêng cho người giữ mã
                <textarea name="private_reply" maxLength={3000} defaultValue={r.private_reply} />
              </label>
              <h3>Nội dung dành cho trang hỏi đáp chung</h3>
              <label>
                Câu hỏi đã lược bỏ thông tin cá nhân
                <input name="heading" defaultValue={r.heading} maxLength={180} />
              </label>
              <label>
                Cơ quan trả lời
                <input name="office" defaultValue={r.office} maxLength={120} />
              </label>
              <label>
                Câu trả lời chung
                <textarea name="reply" defaultValue={r.reply} maxLength={3000} />
              </label>
              <label>
                <input name="visible" type="checkbox" defaultChecked={r.visible} /> Duyệt đăng trên
                trang hỏi đáp chung
              </label>
              <button disabled={busy}>Lưu xử lý</button>
            </form>
          </details>
        ))}
    </div>
  )
}
