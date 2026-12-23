import { documents, extension } from './docs'
import { series } from './radio/directory'
import { BookOpen, Music, Mic, Radio, Tent, Notebook, FileText, ArrowRight } from 'lucide-react'
import Link from 'next/link'
const icons = [Tent, Radio, Music, BookOpen, Notebook, Mic]
export async function Desk() {
  const docs = (await documents()).slice(0, 3)
  return (
    <div className="ct-wrap desk283">
      <section>
        <header>
          <h2>Kho tài liệu</h2>
          <Link href="/tai-lieu">
            Tra cứu <ArrowRight size={15} />
          </Link>
        </header>
        {docs.map((d) => (
          <Link key={d.href} className="deskrow" href={d.href}>
            <FileText />
            <span>{d.title}</span>
            <small>{extension(d.files[0])}</small>
          </Link>
        ))}
        {!docs.length && (
          <form action="/tai-lieu">
            <label>
              Tra cứu văn bản theo tên hoặc số hiệu
              <input name="q" placeholder="Nhập từ khóa…" />
            </label>
            <button>Tìm kiếm</button>
          </form>
        )}
      </section>
      <section>
        <header>
          <h2>Chuyên mục phát thanh</h2>
          <Link href="/truyen-thanh">
            Phòng nghe <ArrowRight size={15} />
          </Link>
        </header>
        <div>
          {series.map(([slug, title], i) => {
            const Icon = icons[i]
            return (
              <Link key={slug} prefetch={false} href={'/truyen-thanh?muc=' + slug}>
                <Icon size={21} />
                {title}
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
