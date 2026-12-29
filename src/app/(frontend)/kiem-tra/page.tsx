import { Label } from '@/edition32/Label'
import { getPayload } from 'payload'
import config from '@payload-config'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { randomUUID } from 'node:crypto'
import Link from 'next/link'
import { grade, letters, questions, version } from '@/modules61/quiz'
import { ClipboardCheck, History, Sparkles, ArrowRight } from 'lucide-react'
import { portalLabel } from '@/ctct/portalLabel'
import { ClearHistory } from '@/edition34/ClearHistory'
import '@/edition34/theme.css'
import '@/modules61/style.css'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Kiểm tra nhận thức | Lữ đoàn 283' }
async function submit(f: FormData) {
  'use server'
  const jar = await cookies()
  const id = jar.get('ct61')?.value || randomUUID()
  const result = await grade(f, id)
  if (!result) redirect('/kiem-tra?loi=1')
  jar.set('ct61', id, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 90 })
  redirect('/kiem-tra?ketqua=' + result.id)
}

async function forget() {
  'use server'
  const jar = await cookies()
  jar.delete('ct61')
  redirect('/kiem-tra')
}
const subjects = [
  'Truyền thống Lữ đoàn & QK4',
  'Chính trị & Điều lệnh',
  'Pháp luật & Kỷ luật',
  'Kỹ năng tra cứu',
]
function classify(name: string) {
  const t = portalLabel(name)
  if (/truyen thong|lich su|quan khu|lu doan|qk4/.test(t)) return 0
  if (/phap luat|ky luat|dieu luat|giao thong/.test(t)) return 2
  if (/tra cuu|tai lieu|tu lieu|du lieu|thong tin|tim kiem/.test(t)) return 3
  if (/chinh tri|dieu lenh|dang|doan vien|loi the/.test(t)) return 1
  return -1
}
const review = [
  ['Truyền thống Lữ đoàn 283', 'Đối chiếu mốc sự kiện và ảnh lưu trữ', '/hanh-trinh-283'],
  [
    'Chính trị và điều lệnh',
    'Đọc bài theo chủ điểm giáo dục chính trị',
    '/posts?muc=giao-duc-chinh-tri',
  ],
  ['Pháp luật và kỷ luật', 'Tra cứu các bài phổ biến pháp luật', '/posts?muc=phap-luat'],
  ['Kỹ năng tra cứu', 'Tìm văn bản theo chủ đề và số hiệu', '/tai-lieu'],
]
export default async function Quiz({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>
}) {
  const p = await searchParams,
    db = await getPayload({ config })
  const visitor = (await cookies()).get('ct61')?.value
  const { docs } = await db.find({
    collection: 'de-thi',
    where: { active: { equals: true } },
    pagination: false,
    depth: 1,
  })
  const history = visitor
    ? (
        await db.find({
          collection: 'luot-thi',
          where: { visitor: { equals: visitor } },
          sort: '-id',
          limit: 50,
        })
      ).docs
    : []
  const d = docs.find((x) => String(x.id) === p.de && questions(x).length)
  const r = history.find((x) => String(x.id) === p.ketqua)

  const tests = docs.filter((x) => questions(x).length)
  const filter = subjects.findIndex((_, i) => String(i) === p.nhom)
  const shown = tests.filter(
    (e) =>
      filter < 0 ||
      classify(e.title) === filter ||
      questions(e).some((q) => classify(q.topic) === filter),
  )
  const rate = history.length
    ? ((100 * history.filter((x) => x.passed).length) / history.length).toLocaleString('vi-VN', {
        maximumFractionDigits: 1,
      }) + '%'
    : '—'
  return (
    <div className="quiz34 wrap7">
      <div className="intro34">
        <div>
          <small>LỮ ĐOÀN 283　/　HỌC TẬP</small>
          <h1>Kiểm tra nhận thức</h1>
          <p>Học tập, kiểm tra và ôn luyện truyền thống Lữ đoàn 283</p>
        </div>
        <div className="stats34">
          {[
            ['Đề đang mở', tests.length + ' đề thi'],
            ['Chuyên đề ôn luyện', review.length + ' chuyên mục'],
            ['Lượt gần nhất', history.length + ' lượt'],
            ['Tỷ lệ đạt', rate],
          ].map(([k, v]) => (
            <div key={k}>
              {k}
              <b>{v}</b>
            </div>
          ))}
        </div>
      </div>
      {(p.loi || (p.de && !d)) && (
        <p role="alert">Đề đã thay đổi, đã đóng hoặc còn thiếu câu trả lời. Hãy mở lại đề.</p>
      )}
      {r && (
        <div role="status" className="result34" data-ok={r.passed}>
          <b>
            {r.percent}% · {r.passed ? 'Đạt' : 'Chưa đạt'}
          </b>
          　<Label text={r.title} /> · Đúng {r.correct}/{r.total} câu
        </div>
      )}
      <div className="board34">
        <div>
          {d ? (
            <section className="take34">
              <Link href="/kiem-tra">← Danh sách đề</Link>
              <h2>
                <Label text={d.title} />
              </h2>
              <form action={submit}>
                <input type="hidden" name="exam" value={d.id} />
                <input type="hidden" name="revision" value={version(d)} />
                <p>
                  {questions(d).length} câu hỏi · Mức đạt {d.pass}%
                </p>
                {questions(d).map((q, i) => (
                  <fieldset key={q.id}>
                    <legend>
                      {i + 1}. {q.title}
                    </legend>
                    {letters.map((x) => (
                      <label key={x}>
                        <input type="radio" name={'q' + q.id} value={x} required /> <b>{x}.</b>{' '}
                        {q[('opt' + x) as 'optA' | 'optB' | 'optC' | 'optD']}
                      </label>
                    ))}
                  </fieldset>
                ))}
                <button className="go34">Nộp bài và xem điểm</button>
              </form>
            </section>
          ) : (
            <>
              <nav aria-label="Nhóm đề">
                {['Tất cả đề', ...subjects].map((s, i) => (
                  <Link
                    key={s}
                    aria-current={filter === i - 1 ? 'page' : undefined}
                    href={i ? '/kiem-tra?nhom=' + (i - 1) : '/kiem-tra'}
                  >
                    {s}
                  </Link>
                ))}
              </nav>
              <h2>
                <ClipboardCheck /> ĐỀ THI ĐANG MỞ <span>({shown.length} đề)</span>
              </h2>
              {shown.map((e) => (
                <article key={e.id}>
                  <div>
                    <h3>
                      <Label text={e.title} />
                    </h3>
                    <p>
                      {questions(e).length} câu hỏi　·　Ước tính{' '}
                      {Math.max(1, Math.ceil(questions(e).length * 1.5))} phút　·　Điểm đạt ≥{' '}
                      {e.pass}%
                    </p>
                    <small>
                      {Array.from(new Set(questions(e).map((q) => q.topic)))
                        .slice(0, 3)
                        .join('　·　')}
                    </small>
                  </div>
                  <Link className="go34" href={'/kiem-tra?de=' + e.id}>
                    Làm bài ngay <ArrowRight />
                  </Link>
                </article>
              ))}
              {!shown.length && (
                <p className="emptyq34">
                  Chưa có đề đang mở ở mục này.{' '}
                  {filter >= 0 && <Link href="/kiem-tra">Xem tất cả đề →</Link>}
                </p>
              )}
              <h2>
                <Sparkles /> ÔN LUYỆN THEO CHUYÊN ĐỀ <span>Học nhanh trước khi thi</span>
              </h2>
              <div className="review34">
                {review.map(
                  ([title, desc, url], i) =>
                    (filter < 0 || filter === i) && (
                      <article key={url}>
                        <div>
                          <h3>{title}</h3>
                          <p>{desc}</p>
                        </div>
                        <Link className="go34" href={url}>
                          Học & ôn ngay
                        </Link>
                      </article>
                    ),
                )}
              </div>
            </>
          )}
        </div>
        <aside>
          <h2>
            <History /> Lịch sử trên trình duyệt
          </h2>
          <p>Tối đa 50 lượt gần nhất · Dùng chung trình duyệt sẽ thấy chung kết quả.</p>
          <div className="scroll34">
            {history.map((h) => (
              <div key={h.id}>
                <div>
                  <h3>
                    <Label text={h.title} />
                  </h3>
                  <p>
                    {new Date(h.createdAt).toLocaleString('vi-VN', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                      timeZone: 'Asia/Ho_Chi_Minh',
                    })}
                    　·　{h.correct}/{h.total} câu · {h.percent}%
                  </p>
                </div>
                <b data-ok={h.passed}>{h.passed ? 'Đạt' : 'Chưa đạt'}</b>
              </div>
            ))}
          </div>
          {history.length ? (
            <ClearHistory action={forget} />
          ) : (
            <p className="emptyq34">Kết quả sẽ hiện ở đây sau khi nộp bài đầu tiên.</p>
          )}
          <small>Tỷ lệ đạt tính theo số lượt đạt trong lịch sử đang hiển thị.</small>
        </aside>
      </div>
    </div>
  )
}
