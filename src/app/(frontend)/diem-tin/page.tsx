import {Label} from '@/edition32/Label'
import { feed, pretty, day8 } from '@/seven/feed8'
import Print from '@/seven/Print8'
import '@/seven/news8.css'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Điểm tin tuần | Sổ tay số 283' }
export default async function Week({ searchParams }: { searchParams: Promise<{ ngay?: string }> }) {
  const { ngay } = await searchParams
  const today = day8(new Date().toISOString())
  const chosen =
    ngay && /^20\d\d-\d\d-\d\d$/.test(ngay) && Number.isFinite(Date.parse(ngay)) ? ngay : today
  const monday = Date.parse(chosen) - ((new Date(chosen).getUTCDay() + 6) % 7) * 86400000
  const date = (i: number) => new Date(monday + i * 86400000).toISOString().slice(0, 10)
  const list = await feed(date(0), date(6))
  return (
    <div className="wrap7 seven week8">
      <small>LỮ ĐOÀN PPK 283　 /　 TỔNG HỢP THEO NGÀY ĐĂNG</small>
      <h1>Điểm tin tuần</h1>
      <form>
        <a href={'?ngay=' + date(-7)}>← Tuần trước</a>
        <input
          aria-label="Chọn ngày trong tuần"
          name="ngay"
          type="date"
          defaultValue={chosen}
          required
        />
        <button>Xem tuần</button>
        <a href={'?ngay=' + date(7)}>Tuần sau →</a>
        <a href="/diem-tin">Tuần này</a>
        <Print
          text={[
            'ĐIỂM TIN TUẦN ' + pretty(date(0)) + ' – ' + pretty(date(6)),
            ...list.map(
              (x, i) =>
                i +
                1 +
                '. ' +
                pretty(x.date) +
                ' · ' +
                x.title +
                (x.summary && x.summary !== x.title ? '\n' + x.summary : ''),
            ),
          ].join('\n\n')}
        />
      </form>
      <h2>
        {pretty(date(0))} – {pretty(date(6))}
      </h2>
      <p>
        {list.length} bài đã đăng　·　{list.filter((x) => x.audio).length} bài có âm thanh　·　
        {list.filter((x) => x.doc).length} bài kèm tài liệu
      </p>
      {!list.length && (
        <p>
          Tuần này chưa có tin. <a href="/posts">Xem tin đơn vị →</a>
        </p>
      )}
      {list.map((x) => (
        <article key={x.id}>
          <time>{pretty(x.date)}</time>
          <div>
            <small>{x.tags.join(' · ')}</small>
            <h3>
              <a href={x.href}><Label text={x.title}/></a>
            </h3>
            {x.summary !== x.title && <p>{x.summary}</p>}
            <div className="links8">
              {x.actions.map(([a, u]) => (
                <a key={a} href={u}>
                  {a} ↗
                </a>
              ))}
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
