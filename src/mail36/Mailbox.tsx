'use client'
import { useState } from 'react'
import { ArrowRight, Check, Paperclip, Search, Star, Copy } from 'lucide-react'
import { portalLabel } from '@/ctct/portalLabel'
import { topics, states, date, send, type Answer } from './shared'
export function Mailbox({ answers }: { answers: Answer[] }) {
  const [filter, pick] = useState(''),
    [term, search] = useState(''),
    [hidden, hide] = useState(true),
    [direct, ask] = useState(false),
    [lookup, mode] = useState(false),
    [busy, wait] = useState(false),
    [err, error] = useState(''),
    [code, save] = useState(''),
    [filename, file] = useState(''),
    [copied, copy] = useState(false)
  const [result, set] = useState<{ status: number; changed: string; private_reply: string }>()
  const list = answers
    .filter((x) => !filter || x.category === filter)
    .filter((x) =>
      portalLabel([x.heading, x.reply, x.office].join(' ')).includes(portalLabel(term)),
    )
  function change(v: boolean) {
    mode(v)
    error('')
    set(undefined)
  }
  return (
    <div className="wrap7 box36">
      <small>LỮ ĐOÀN 283　 /　 CÔNG TÁC TƯ TƯỞNG</small>
      <header>
        <h1>Hòm thư hỏi – đáp & Phản ánh nội bộ</h1>
        <b>TIẾP NHẬN · GIẢI ĐÁP · KIỂM DUYỆT</b>
      </header>
      <p>
        Gửi ý kiến về chế độ, đời sống, pháp luật và học tập. Tra cứu phản hồi riêng bằng mã nhận
        được sau khi gửi.
      </p>
      <div className="cols36">
        <section className="paper36">
          <div className="line36">
            <h2>{lookup ? 'TRA CỨU PHẢN HỒI' : 'GỬI Ý KIẾN, PHẢN ÁNH MỚI'}</h2>
            <button disabled={busy} onClick={() => change(!lookup)}>
              {lookup ? '← Gửi ý kiến' : 'Tra cứu mã'}
            </button>
          </div>
          {code && (
            <div className="receipt36" role="status">
              <strong>Đã gửi đến hòm thư</strong>
              <p>Lưu mã này để xem phản hồi riêng. Ai có mã đều có thể xem phản hồi.</p>
              <code>{code}</code>
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(code)
                    copy(true)
                  } catch {
                    error('Hãy chọn mã rồi nhấn Ctrl + C.')
                  }
                }}
              >
                <Copy />
                {copied ? 'Đã sao chép' : 'Sao chép mã'}
              </button>
              　
              <button
                onClick={() => {
                  save('')
                  copy(false)
                  change(false)
                }}
              >
                Đóng mã
              </button>
            </div>
          )}
          {lookup && (
            <form
              onSubmit={async (ev) => {
                ev.preventDefault()
                wait(true)
                error('')
                set(undefined)
                try {
                  set(await send(new FormData(ev.currentTarget)))
                } catch (e) {
                  error((e as Error).message)
                } finally {
                  wait(false)
                }
              }}
            >
              <input name="op" type="hidden" value="lookup" />
              <label>
                Mã tra cứu
                <input name="code" required autoComplete="off" defaultValue={code} maxLength={64} />
              </label>
              <button className="submit36" disabled={busy}>
                Xem phản hồi
              </button>
              {result && (
                <div className="response36" role="status">
                  <b>
                    {states[result.status]} · {date(result.changed)}
                  </b>
                  <p>{result.private_reply || 'Chưa có lời nhắn riêng.'}</p>
                </div>
              )}
            </form>
          )}
          <form
            hidden={lookup || !!code}
            onSubmit={async (ev) => {
              ev.preventDefault()
              const form = ev.currentTarget
              error('')
              wait(true)
              try {
                const res = await send(new FormData(form))
                save(res.code)
                form.reset()
                hide(true)
                ask(false)
                file('')
              } catch (e) {
                error((e as Error).message)
              } finally {
                wait(false)
              }
            }}
          >
            <input type="hidden" name="op" value="send" />
            <div className="note36">
              <Star /> Chỉ cán bộ có quyền xử lý được xem thư gốc. Không gửi thông tin mật, tài liệu
              hạn chế lưu hành hoặc dữ liệu cá nhân không cần thiết.
            </div>
            <label>
              Lĩnh vực phản ánh
              <select name="category">
                {topics.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Tiêu đề câu hỏi / phản ánh
              <input
                name="title"
                required
                maxLength={180}
                placeholder="Ví dụ · Thắc mắc về tiêu chuẩn quân trang"
              />
            </label>
            <textarea
              name="body"
              aria-label="Nội dung chi tiết"
              required
              maxLength={4000}
              placeholder="Nội dung chi tiết thắc mắc hoặc kiến nghị…"
            />
            <label className="check36">
              <input
                type="checkbox"
                checked={hidden}
                name="hidden"
                onChange={(e) => hide(e.target.checked)}
              />
              Giấu tên người gửi
            </label>
            {!hidden && (
              <label>
                Họ tên hoặc đơn vị (chỉ cán bộ xử lý xem)
                <input name="sender" required maxLength={100} />
              </label>
            )}
            <label className="check36">
              <input
                type="checkbox"
                checked={direct}
                name="direct"
                onChange={(e) => ask(e.target.checked)}
              />
              Đăng ký nhận phản hồi trực tiếp
            </label>
            {direct && (
              <label>
                Địa chỉ liên hệ nội bộ
                <input name="contact" required maxLength={180} />
                <small>
                  Cán bộ xử lý sẽ thấy địa chỉ này và liên hệ trực tiếp, kể cả khi giấu tên.
                </small>
              </label>
            )}
            <label className="file36">
              <Paperclip />
              {filename || 'Đính kèm ảnh hoặc PDF · Tối đa 5 MB'}
              <input
                type="file"
                name="file"
                accept=".png,.jpg,.jpeg,.pdf"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f && f.size > 5242880) {
                    e.target.value = ''
                    file('')
                    error('Tệp vượt 5 MB.')
                  } else {
                    file(f?.name || '')
                    error('')
                  }
                }}
              />
            </label>
            <button className="submit36" disabled={busy}>
              {busy ? 'Đang gửi…' : 'Gửi phản ánh đến Ban Chỉ huy'} <ArrowRight />
            </button>
            <small>Thư được chuyển tới hòm thư nội bộ để phân loại và xử lý theo thẩm quyền.</small>
          </form>
          {err && <p role="alert">{err}</p>}
        </section>
        <section>
          <h2>CÂU HỎI & PHẢN ÁNH ĐÃ GIẢI ĐÁP</h2>
          <div className="tabs36">
            {['', ...topics].map((t) => (
              <button key={t} aria-pressed={filter === t} onClick={() => pick(t)}>
                {t || 'Tất cả'} ({answers.filter((a) => !t || a.category === t).length})
              </button>
            ))}
          </div>
          <label className="search36">
            <Search />
            <input
              type="search"
              value={term}
              onChange={(e) => search(e.target.value)}
              placeholder="Tìm kiếm nội dung đã giải đáp…"
              aria-label="Tìm câu hỏi và câu trả lời"
            />
          </label>
          {list.map((a, i) => (
            <article key={i}>
              <div className="meta36">
                <b data-topic={topics.indexOf(a.category)}>{a.category}</b>
                {date(a.changed)}
                <strong data-state={a.status}>
                  <Check />
                  {states[a.status]}
                </strong>
              </div>
              <h3>{a.heading}</h3>
              <div className="response36">
                <b>Trả lời từ {a.office}. </b>
                {a.reply}
              </div>
            </article>
          ))}
          {!list.length && (
            <article>
              {answers.length
                ? 'Không tìm thấy câu trả lời phù hợp.'
                : 'Chưa có phản hồi được duyệt đăng. Anh chị có thể gửi câu hỏi ở biểu mẫu bên cạnh.'}
            </article>
          )}
          <small>Chỉ hiển thị nội dung đã được biên tập và duyệt đăng để cùng tham khảo.</small>
        </section>
      </div>
    </div>
  )
}
