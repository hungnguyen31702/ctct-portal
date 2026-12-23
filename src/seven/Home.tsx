import { feed, pretty } from './feed8'
import type { ArchiveBlock } from '@/payload-types'
import { documents, extension } from '@/ctct/docs'
import { BookOpen, FileText, ArrowRight } from 'lucide-react'
import './news8.css'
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
      <div className="split7">
        <a
          className="lead7"
          href={lead?.href || '/diem-tin'}
          style={{
            backgroundImage:
              'linear-gradient(0deg,#130d0af7,rgba(19,13,10,.45) 55%,transparent),url(' +
              JSON.stringify(lead?.image || '/ctct.svg') +
              ')',
            backgroundColor: '#402021',
            ...(!lead?.image
              ? {
                  backgroundSize: 'cover,auto 42%',
                  backgroundPosition: 'center,center 18%',
                  backgroundRepeat: 'no-repeat',
                }
              : {}),
          }}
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
            <h2>Tin mới</h2>
            <a href="/posts?muc=tat-ca">Tất cả →</a>
          </header>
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
        <section>
          <header>
            <h2>Hình ảnh hoạt động</h2>
            <a href="/da-phuong-tien">Thư viện →</a>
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
          {!gallery.length && <a href="/da-phuong-tien">Mở thư viện ảnh và video →</a>}
        </section>
        <section>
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
