import config from '@payload-config'
import { getPayload } from 'payload'
import { live } from '@/seven/data'
import { ArrowRight, BookOpen } from 'lucide-react'
import Link from 'next/link'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Học theo chuyên đề | Sổ tay số 283' }
export default async function Study({ searchParams }: { searchParams: Promise<{ de?: string }> }) {
  const { de } = await searchParams
  const all = await live(await getPayload({ config }))
  const subjects = Array.from(new Set(all.map((d) => d.subject)))
  const list = de ? all.filter((d) => d.subject === de) : all
  return (
    <div className="wrap7 seven">
      <h1>Học theo chuyên đề</h1>
      <div className="pills7">
        <Link href="/hoc-tap" aria-current={!de}>
          Tất cả ({all.length})
        </Link>
        {subjects.map((t) => (
          <Link key={t} aria-current={de === t} href={'/hoc-tap?de=' + encodeURIComponent(t)}>
            {t}
          </Link>
        ))}
      </div>
      {list.map((d) => (
        <Link key={d.id} className="lesson7" href={'/hoc-tap/' + d.id}>
          <div
            style={{
              backgroundImage: 'url(' + JSON.stringify(d.links.image || '/books61.webp') + ')',
            }}
          />
          <section>
            <small>
              {d.subject} · {d.duration} phút · {d.slides.length} phần
            </small>
            <h2>{d.title}</h2>
            <p>{d.goal}</p>
            <b>
              Vào học <ArrowRight size={17} />
            </b>
          </section>
        </Link>
      ))}
      {!list.length && (
        <p>
          Chưa có chuyên đề phù hợp. <Link href="/tai-lieu">Xem kho tài liệu →</Link>
        </p>
      )}
      <header>
        <h2>
          <BookOpen /> Bài đọc theo chủ điểm
        </h2>
      </header>
      <div className="pills7">
        <Link href="/posts?muc=giao-duc-chinh-tri">Giáo dục chính trị</Link>
        <Link href="/posts?muc=phap-luat">Pháp luật</Link>
        <Link href="/posts?muc=guong-dien-hinh">Gương điển hình</Link>
      </div>
    </div>
  )
}
