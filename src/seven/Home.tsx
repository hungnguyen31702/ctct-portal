import { feed, pretty } from './feed8'
import type { ArchiveBlock } from '@/payload-types'
import { documents, extension } from '@/ctct/docs'
import { BookOpen, FileText, ArrowRight } from 'lucide-react'
import './news8.css'
import '@/journey28/home.css'
export async function Home({ selected }: { selected?: ArchiveBlock['selectedDocs'] }) {
  const [all, docs] = await Promise.all([feed(), documents()])
  const pins = (selected || []).flatMap((d) =>
    typeof d.value === 'object' && d.value ? [d.value.id] : [d.value],
  )
  const pool = all.filter((x) => !x.audio && !x.doc)
  const lead =
    pins.map((id) => pool.find((p) => p.id === id)).find(Boolean) ||
    pool.find((x) => x.unit && x.image) ||
    pool.find((x) => x.image) ||
    pool[0]
  const rest = pool.filter((x) => x !== lead).slice(0, 4)
  const gallery = all.filter((x) => x.image && (x.video || x.album)).slice(0, 3)
  const topics = [
    ['giao-duc-chinh-tri', 'Giáo dục chính trị'],
    ['phap-luat', 'Phổ biến pháp luật'],
    ['guong-dien-hinh', 'Gương điển hình'],
  ]
  return (
    <div className="wrap7 seven home7">
      <div className={rest.length ? 'split7' : 'split7 compact28'}>
        <a
          className="lead7"
          href={lead?.href || '/diem-tin'}
          style={
            lead?.image
              ? {
                  backgroundImage:
                    'linear-gradient(0deg,#130d0af7,rgba(19,13,10,.46) 60%,transparent),url(' +
                    JSON.stringify(lead.image) +
                    ')',
                }
              : { background: 'linear-gradient(118deg,#361419,#701d27 78%,#862d2d)' }
          }
        >
          <div className="tag7">
            {lead?.tags[0] || 'Lữ đoàn PPK 283'}　 {lead && pretty(lead.date)}
          </div>
          <h1>{lead?.title || 'Điểm tin tuần'}</h1>
          <strong>
            {lead ? 'Đọc tin' : 'Mở điểm tin'} <ArrowRight size={17} />
          </strong>
        </a>
        <section className="press7">
          <header>
            <h2>{rest.length ? 'Tin mới' : 'Khám phá'}</h2>
            <a href="/posts?muc=tat-ca">Tất cả tin →</a>
          </header>
          {!rest.length && (
            <>
              <a className="story7" href="/da-phuong-tien">
                <small>ẢNH VÀ VIDEO</small>
                <b>Hành trình 283 →</b>
              </a>
              <a className="story7" href="/dan-van">
                <small>DÂN VẬN</small>
                <b>Dấu chân Bộ đội Cụ Hồ →</b>
              </a>
              <a className="story7" href="/thao-truong-so">
                <small>THỰC HÀNH</small>
                <b>Thao trường số →</b>
              </a>
            </>
          )}
          {rest.map((x) => (
            <a className="story7" key={x.id} href={x.href}>
              <small>
                {x.tags[0]} <time>{pretty(x.date)}</time>
              </small>
              <b>{x.title}</b>
            </a>
          ))}
          <a className="digest8" href="/diem-tin">
            <BookOpen /> Điểm tin tuần <ArrowRight />
          </a>
        </section>
      </div>
      <nav className="short7">
        <b>Chủ điểm</b>
        {topics.map(([slug, t]) => (
          <a key={slug} href={'/posts?muc=' + slug}>
            {t}
          </a>
        ))}
        <a href="/tra-cuu">Tra cứu toàn bộ →</a>
      </nav>
      <div className="split7">
        {gallery.length > 0 && (
          <section>
            <header>
              <h2>Tư liệu mới đăng</h2>
              <a href="/da-phuong-tien">Hành trình 283 →</a>
            </header>
            <div className="gallery8">
              {gallery.map((x) => (
                <a key={x.id} href={'/da-phuong-tien?xem=' + (x.video ? 'video-' : 'anh-') + x.id}>
                  <img src={x.image!} alt="" />
                  <small>
                    {x.video ? 'Video' : 'Album'} · {pretty(x.date)}
                  </small>
                  <h3>{x.title}</h3>
                </a>
              ))}
            </div>
            {!gallery.length && <a href="/da-phuong-tien">Xem dòng thời gian →</a>}
          </section>
        )}
        <section style={!gallery.length ? { gridColumn: '1/-1' } : undefined}>
          <header>
            <h2>Tài liệu mới</h2>
            <a href="/tai-lieu">Mở kho →</a>
          </header>
          {docs.slice(0, 4).map((d) => (
            <a href={d.href} key={d.href} className="row7">
              <span className="file7">
                <FileText />
                {extension(d.files[0])}
              </span>
              <div>
                <h3>{d.title}</h3>
                <p>{[d.code, d.subject].filter(Boolean).join(' · ')}</p>
              </div>
            </a>
          ))}
          {!docs.length && <p>Chưa có tệp đã xuất bản.</p>}
        </section>
      </div>
    </div>
  )
}
