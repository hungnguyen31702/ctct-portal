import {Label} from '@/edition32/Label'
import { getPayload } from 'payload'
import config from '@payload-config'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { randomUUID } from 'node:crypto'
import Link from 'next/link'
import { grade, letters, questions, version } from '@/modules61/quiz'
import { ClipboardCheck, History } from 'lucide-react'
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
  const d = docs.find((x) => String(x.id) === p.de)
  const r = history.find((x) => String(x.id) === p.ketqua)
  return (
    <div className="ct-wrap m61">
      <header>
        <div>
          <small>Lữ đoàn 283 / Học tập</small>
          <h1>Kiểm tra nhận thức</h1>
        </div>
        <Link href="/kiem-tra">Danh sách đề</Link>
      </header>
      {p.loi && <p role="alert">Đề đã thay đổi hoặc thiếu câu trả lời. Hãy mở lại đề.</p>}
      {r && (
        <div className="result61">
          <strong>
            {r.percent}% · {r.passed ? 'Đạt' : 'Chưa đạt'}
          </strong>{' '}
          <Label text={r.title}/> — Đúng {r.correct}/{r.total} câu
        </div>
      )}
      <div className="columns61">
        <section>
          <h2>
            <ClipboardCheck /> {d ? d.title : 'Đề đang mở'}
          </h2>
          {d ? (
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
              <button>Nộp bài và xem điểm</button>
            </form>
          ) : (
            docs.map((e) => (
              <Link className="exam61" key={e.id} href={'/kiem-tra?de=' + e.id}>
                <div>
                  <h3><Label text={e.title}/></h3>
                  {questions(e).length} câu hỏi · Đạt từ {e.pass}%
                </div>
                <b>Làm bài →</b>
              </Link>
            ))
          )}
          {!docs.length && <p>Chưa có đề mở.</p>}
        </section>
        <section>
          <h2>
            <History /> Lịch sử trên trình duyệt
          </h2>
          <p>50 lượt gần nhất · Dùng chung trình duyệt sẽ thấy chung kết quả.</p>
          {history.map((h) => (
            <article key={h.id}>
              <b><Label text={h.title}/></b>
              <p>
                {new Date(h.createdAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}
              </p>
              <strong>
                {h.correct}/{h.total} · {h.percent}% · {h.passed ? 'Đạt' : 'Chưa đạt'}
              </strong>
            </article>
          ))}
        </section>
      </div>
    </div>
  )
}
