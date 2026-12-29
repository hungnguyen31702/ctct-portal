'use client'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { portalLabel as norm } from '@/ctct/portalLabel'
const kinds = [
  'Tất cả',
  'Chuyên đề',
  'Tài liệu',
  'Tin bài',
  'Truyền thanh',
  'Hành trình 283',
  'Kiểm tra',
  'Thao trường',
  'Dân vận',
  'Tiểu đoàn 3',
]
type Row = {
  title: string
  kind: number
  note: string
  meta: string
  href: string
  pdf: string
  td: boolean
  badge: string
}
function mark(text: string, q: string) {
  const t = text.normalize('NFC'),
    key = norm(q)
  if (!key) return t
  const folded = Array.from(t, (c) => norm(c) || ' '.repeat(c.length)).join('')
  const tokens = key.split(' ').slice(0, 20)
  const pattern = [tokens.join(' +'), ...tokens.sort((a, b) => b.length - a.length)].join('|')
  let end = 0
  const nodes = []
  for (const m of folded.matchAll(new RegExp(pattern, 'g'))) {
    const start = m.index!
    nodes.push(t.slice(end, start))
    end = start + m[0].length
    nodes.push(<mark key={start}>{t.slice(start, end)}</mark>)
  }
  return (
    <>
      {nodes}
      {t.slice(end)}
    </>
  )
}
export default function Results({ rows, q, failed }: { rows: Row[]; q: string; failed: boolean }) {
  const params = useSearchParams()
  const k = Number(params.get('k')),
    tab = kinds[k] ? k : 0
  const order = params.get('sort') === 'az' ? 'az' : 'rank'
  const select = (i: number) =>
    rows.filter((r) => !i || (i === 9 ? r.td : r.kind === i || (i === 5 && r.kind === 9)))
  const list = select(tab)
  if (order === 'az') list.sort((a, b) => a.title.localeCompare(b.title, 'vi'))
  const total = Math.max(1, Math.ceil(list.length / 15)),
    page = Math.max(1, Math.min(total, parseInt(params.get('p') || '1') || 1))
  function url(i: number, n = 1, sort = order) {
    return '/tra-cuu?' + new URLSearchParams({ q, k: String(i), p: String(n), sort })
  }
  function change(href: string) {
    window.history.pushState(null, '', href)
  }
  if (!norm(q)) return null
  return (
    <>
      <nav className="tabs42" aria-label="Nguồn kết quả">
        {[0, 2, 3, 4, 5, 9, 8, 7, 6, 1].map((i) => {
          const count = select(i).length
          return (
            <a
              key={i}
              href={url(i)}
              aria-current={tab === i ? 'page' : undefined}
              className={count ? '' : 'zero42'}
              onClick={(e) => {
                if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
                e.preventDefault()
                if (tab !== i) change(url(i))
              }}
            >
              {kinds[i]} <b>{count}</b>
            </a>
          )
        })}
      </nav>
      {failed && <p>Một số tệp chưa đọc được. Kết quả có thể thiếu nội dung.</p>}
      <div className="sum42">
        <strong aria-live="polite">
          Tìm thấy {list.length} kết quả cho “{q}”
        </strong>
        <label>
          Sắp xếp{' '}
          <select value={order} onChange={(e) => change(url(tab, 1, e.target.value))}>
            <option value="rank">Phù hợp nhất</option>
            <option value="az">Tiêu đề A–Z</option>
          </select>
        </label>
      </div>
      <section key={url(tab, page)} className="matches42">
        {!list.length && (
          <p>Không có kết quả trong mục này. Hãy thử từ khóa khác hoặc chọn Tất cả.</p>
        )}
        {list.slice((page - 1) * 15, page * 15).map((r) => (
          <article key={r.kind + r.href}>
            <Link href={r.href} prefetch={false}>
              <span data-source={r.badge === 'Album ảnh' ? 'album' : r.kind}>{r.badge}</span>
              <h3>{mark(r.title.replace(/^\[MẪU 283\]\s*/, ''), q)}</h3>
              <small>{mark(r.meta || kinds[r.kind], q)}</small>
              <p>{mark(r.note, q)}</p>
            </Link>
            {r.pdf && (
              <a className="pdf42" href={r.pdf} target="_blank" rel="noopener">
                Mở PDF ↗
              </a>
            )}
            {r.kind === 4 && (
              <Link className="listen42" href={r.href}>
                ▶　{r.href.includes('giay=') ? 'Nghe đoạn khớp' : 'Nghe bản thu'}
              </Link>
            )}
          </article>
        ))}
      </section>
      {total > 1 && (
        <nav className="tabs42">
          {[page - 1, page + 1]
            .filter((n) => n >= 1 && n <= total)
            .map((n) => (
              <button
                key={n}
                onClick={() => {
                  change(url(tab, n))
                  document.querySelector('.tabs42')?.scrollIntoView({ block: 'center' })
                }}
              >
                {n < page ? '← Trước' : 'Tiếp →'} · {n}/{total}
              </button>
            ))}
        </nav>
      )}
    </>
  )
}
