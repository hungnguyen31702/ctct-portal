import { demo } from '@/modules61/quiz'
import { staff, decide, stats, choices, actions, current, headings } from '@/modules61/desk'
import { canReview } from '@/modules61/schema'
import { redirect } from 'next/navigation'
import { ChartColumn, ClipboardList, History } from 'lucide-react'
import '@/modules61/style.css'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Bàn biên tập | Lữ đoàn 283', robots: { index: false } }
async function sample() {
  'use server'
  const { user } = await staff()
  if (!canReview(user?.id)) redirect('/admin/login')
  await demo()
  redirect('/kiem-tra')
}
async function save(f: FormData) {
  'use server'
  const { user } = await staff()
  if (!user) redirect('/admin/login')
  let ok = false
  try {
    ok = await decide(f, user)
  } catch (e) {
    console.error('CT61 review', e instanceof Error ? e.message : 'error')
  }
  redirect('/nghiep-vu?ok=' + Number(ok))
}
export default async function Desk({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { user, db } = await staff()
  if (!user) redirect('/admin/login')
  const reviewer = canReview(user.id),
    p = await searchParams
  const [papers, posts, { docs: log }, s] = await Promise.all([
    db.find({ collection: 'van-ban', draft: true, depth: 0, pagination: false }),
    db.find({ collection: 'posts', draft: true, depth: 0, pagination: false }),
    db.find({ collection: 'nhat-ky-duyet', pagination: false, sort: '-id' }),
    reviewer ? stats() : null,
  ])
  const empty = reviewer && !(await db.count({ collection: 'de-thi' })).totalDocs
  const drafts = [
    ...papers.docs.map((d) => ({ ...d, source: 'van-ban' })),
    ...posts.docs.map((d) => ({ ...d, source: 'posts' })),
  ].filter((d) => d._status === 'draft' && d.title)
  return (
    <div className="ct-wrap m61">
      <header>
        <div>
          <small>
            {reviewer ? 'Người duyệt' : 'Biên tập viên'} · {user.name || user.email}
          </small>
          <h1>Bàn biên tập</h1>
        </div>
        <a href="/admin">Payload Admin →</a>
      </header>
      {p.ok && (
        <p role="alert">
          {p.ok === '1'
            ? 'Đã ghi nhận thao tác.'
            : 'Chưa lưu. Kiểm tra dữ liệu bắt buộc, phiên bản mới nhất và lý do trả bài.'}
        </p>
      )}
      {s && (
        <>
          <div className="metrics61">
            {s.metrics.map(([title, n]) => (
              <div key={title}>
                <b>{n}</b>
                {title}
              </div>
            ))}
          </div>
          <section>
            <a style={{ float: 'right' }} href="/nghiep-vu/bao-cao">
              Tải báo cáo CSV ↓
            </a>
            <h2>
              <ChartColumn /> Kết quả kiểm tra
            </h2>
            {s.rows.length ? (
              <table>
                <thead>
                  <tr>
                    {headings.map((x) => (
                      <th key={x}>{x}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {s.rows.map((r) => (
                    <tr key={r[0]}>
                      {r.map((x, i) => (
                        <td key={i}>{x}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div>
                <p>Chưa có lượt thi.</p>
                {empty && (
                  <form action={sample}>
                    <button>Tạo và mở đề mẫu 2 câu</button>
                  </form>
                )}
              </div>
            )}
          </section>
        </>
      )}
      <div className="columns61">
        <section>
          <h2>
            <ClipboardList /> Nội dung đang soạn · {drafts.length}
          </h2>
          <p>Mở tiêu đề để xem nội dung. Khi sửa bản nháp, hãy gửi duyệt lại phiên bản mới.</p>
          {drafts.map((d) => {
            const key = d.source + '-' + d.id,
              last = current(log, key, d.updatedAt)
            return (
              <article key={key}>
                <small>
                  {d.source === 'posts' ? 'Bài viết' : 'Văn bản'} ·{' '}
                  {last?.action === 'Gửi duyệt'
                    ? 'Chờ duyệt'
                    : last?.action === 'Phê duyệt'
                      ? 'Đã duyệt'
                      : last?.action || 'Nháp'}
                </small>
                <h3>
                  <a href={'/admin/collections/' + d.source + '/' + d.id}>{d.title} ↗</a>
                </h3>
                {last?.note && <p>{last.note}</p>}
                <form action={save}>
                  <input type="hidden" name="collection" value={d.source} />
                  <input type="hidden" name="id" value={d.id} />
                  <input type="hidden" name="rev" value={d.updatedAt} />
                  {choices(last?.action || '', reviewer).includes(2) && (
                    <textarea
                      name="note"
                      placeholder="Ý kiến (bắt buộc khi trả bài)"
                      aria-label="Ý kiến"
                      maxLength={800}
                    />
                  )}
                  {choices(last?.action || '', reviewer).map((i) => (
                    <button key={i} name="step" value={i}>
                      {actions[i]}
                    </button>
                  ))}
                </form>
              </article>
            )
          })}
        </section>
        <section>
          <h2>
            <History /> Lịch sử duyệt
          </h2>
          <a href="/admin/collections/nhat-ky-duyet">Xem toàn bộ →</a>
          {log.slice(0, 15).map((l) => (
            <article key={l.id}>
              <small>
                {new Date(l.createdAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}
              </small>
              <p>
                {l.actor} · <strong>{l.action}</strong>
              </p>
              <b>{l.title}</b>
              {l.note && <p>{l.note}</p>}
            </article>
          ))}
        </section>
      </div>
    </div>
  )
}
