'use client'
import { useRef, useState } from 'react'
import { Scale45 } from '@/pages45/Radio'
import { Label } from '@/edition32/Label'
import { Printer, Maximize, Download, FileText, Search, Filter } from 'lucide-react'
import '@/pages45/press.css'
import './paper.css'
type Doc = {
  title: string
  type: string
  summary: string
  code: string
  agency: string
  date: string
  href: string
  files: { url: string; size: number; updated: string; ext: string; name: string; text: string }[]
}
const date = (s: string) => s?.slice(0, 10).split('-').reverse().join('/')
export function Shelf({
  rows,
  groups,
  subjects,
  total,
  page,
  pages,
  values,
  failed,
}: {
  rows: Doc[]
  groups: { type: string; count: number }[]
  subjects: string[]
  total: number
  page: number
  pages: number
  values: Record<string, string>
  failed: boolean
}) {
  const [i, pick] = useState(0),
    [j, file] = useState(0),
    [wide, zoom] = useState(false),
    frame = useRef<HTMLIFrameElement>(null)
  const d = rows[i],
    m = d?.files[j]
  function url(n: number) {
    const p = new URLSearchParams(values)
    p.set('trang', String(n))
    return '/tai-lieu?' + p
  }
  function print() {
    if (m.ext === 'PDF') {
      try {
        frame.current!.contentWindow!.print()
      } catch {
        window.open(m.url, '_blank', 'noopener')
      }
    } else window.print()
  }
  return (
    <div
      className="press45 paper47 shelf47"
      onKeyDown={(e) => {
        if (e.key === 'Escape') zoom(false)
      }}
    >
      <Scale45 />
      <small>SỔ TAY SỐ 283　 /　 KHO VĂN BẢN SỐ</small>
      <h1>
        Tài liệu & văn bản <small>Tra cứu nhanh</small>
      </h1>
      <form action="/tai-lieu" className="box47">
        <label>
          <Search />
          <button hidden name="loai" value={values.loai} />
          <input name="q" defaultValue={values.q} placeholder="Tìm tên, trích yếu, chuyên mục…" />
        </label>
        <div className="chips47">
          {[{ type: '', count: groups.reduce((sum, g) => sum + g.count, 0) }, ...groups].map(
            (g) => (
              <button name="loai" key={g.type} value={g.type} aria-pressed={g.type === values.loai}>
                {g.type || 'Tất cả'} ({g.count})
              </button>
            ),
          )}
        </div>
        <div className="dates47">
          <input aria-label="Từ ngày" name="tu" type="date" defaultValue={values.tu} /> –{' '}
          <input aria-label="Đến ngày" name="den" type="date" defaultValue={values.den} />
        </div>
        <details>
          <summary title="Chủ đề">
            <Filter />
          </summary>
          <select name="de" defaultValue={values.de}>
            {['', ...subjects].map((s) => (
              <option key={s} value={s}>
                {s || 'Tất cả chủ đề'}
              </option>
            ))}
          </select>
        </details>
        <button name="loai" value={values.loai} title="Tìm kiếm" className="solid47">
          <Search />
        </button>
      </form>
      {Object.values(values).some(Boolean) && <a href="/tai-lieu">Xóa bộ lọc × {values.de}</a>}
      {failed && <p>Một số tệp chưa đọc được nội dung.</p>}
      <div className="split47">
        <div className="box47 docs47">
          <div className="line47">
            <b>Ngày ban hành</b>
            <b>Tên tài liệu & trích yếu</b>
            <b>Nhóm</b>
            <b>Hiệu lực</b>
            <b>Tệp</b>
          </div>
          {rows.map((r, k) => (
            <button
              key={r.href}
              className="line47"
              aria-pressed={i === k}
              onClick={() => {
                pick(k)
                file(0)
              }}
            >
              <time>{date(r.date)}</time>
              <span>
                <b>
                  <Label text={r.title} />
                </b>
                <span>{r.summary}</span>
              </span>
              <span>{r.type}</span>
              <span>Chưa rõ</span>
              <span>
                {r.files[0]?.ext} <FileText />
              </span>
            </button>
          ))}
          {!total && <p>Không có tài liệu phù hợp.</p>}
          <div className="pager47">
            Hiển thị {total ? (page - 1) * 6 + 1 : 0} – {Math.min(total, page * 6)} trên {total} tài
            liệu{' '}
            <span>
              {page > 1 && <a href={url(page - 1)}>←　</a>}Trang {page} / {pages}
              {page < pages && <a href={url(page + 1)}>　→</a>}
            </span>
          </div>
        </div>
        {m && (
          <div className={'box47 preview47 ' + (wide ? 'wide47' : '')}>
            <div>
              <button onClick={() => zoom(!wide)}>
                <Maximize /> {wide ? 'Thu nhỏ' : 'Xem toàn màn hình'}
              </button>
              <a href={m.url} download={m.name}>
                <Download /> Tải {m.ext}
              </a>
              <button className="solid47" onClick={print}>
                <Printer /> In A4
              </button>
            </div>
            {d.files.length > 1 && (
              <select value={j} onChange={(e) => file(+e.target.value)}>
                {d.files.map((x, k) => (
                  <option key={k} value={k}>
                    {x.name}
                  </option>
                ))}
              </select>
            )}
            {m.ext === 'PDF' ? (
              <iframe
                key={m.url + wide}
                ref={frame}
                title={d.title}
                src={m.url + (wide ? '#view=FitH' : '#toolbar=0&zoom=24')}
              />
            ) : (
              <article>
                <b>{d.agency}</b>
                <h2>{d.title}</h2>
                <p>{m.text || d.summary}</p>
                <small>
                  {m.text ? 'Bản xem trước dạng chữ' : 'Trích yếu · tải tệp để xem đầy đủ'}
                </small>
              </article>
            )}
            <div className="info47">
              <span>
                Nhóm <b>{d.type}</b>
              </span>
              <span>Cập nhật {date(m.updated)}</span>
              <span>{Math.ceil(m.size / 1024)} KB</span>
            </div>
            <a href={d.href} className="related47">
              <small>
                ↗ {d.href.startsWith('/posts/') ? 'Bài viết liên quan' : 'Chi tiết văn bản'}
              </small>
              <br />
              {d.code || d.title} →
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
