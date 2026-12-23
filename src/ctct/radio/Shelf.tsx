import Link from 'next/link'
import { TentTree, AudioLines, Music2, BookOpen, NotebookPen, Mic, Layers3 } from 'lucide-react'
import { series, themes } from './directory'
import './shelf.css'
const icons = [TentTree, AudioLines, Music2, BookOpen, NotebookPen, Mic]
export function Shelf({
  selected,
  counts,
  total,
}: {
  selected: string
  counts: Record<string, number>
  total: number
}) {
  return (
    <div className="shelf283" id="chuyen-muc">
      <div className="shelf-head">
        <h1>Truyền thanh nội bộ</h1>
        <Link href="/truyen-thanh" prefetch={false} aria-current={!selected ? 'page' : undefined}>
          <Layers3 size={17} />
          Tất cả bản thu ({total})
        </Link>
      </div>
      <nav aria-label="Chuyên mục phát thanh" className="series283">
        {series.map(([slug, title], i) => {
          const Icon = icons[i]
          return (
            <Link
              key={slug}
              prefetch={false}
              aria-current={slug === selected ? 'page' : undefined}
              href={'/truyen-thanh?muc=' + slug}
            >
              <div className="art283">
                <svg viewBox="0 0 200 86" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M0 69L30 57 51 64 90 39 138 62 175 44 200 50V86H0Z" fill="#ffffff20" />
                  <path d="M0 70L21 66 57 74 98 59 130 68 177 50 200 54V86H0Z" fill="#00172c40" />
                  <path d="M0 76Q48 57 114 78T200 66V86H0Z" fill="#00152c55" />
                  {Array.from({ length: 26 }, (_, n) => {
                    const h = 2 + Math.abs(Math.sin(n * 1.37)) * (n < 13 ? n : 26 - n) * 1.35
                    const x = n * 6 + 25
                    return (
                      <path
                        key={n}
                        d={'M' + x + ' ' + (40 - h) + 'v' + 2 * h}
                        stroke="#ffffff63"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    )
                  })}
                </svg>
                <Icon size={36} strokeWidth={1.65} />
              </div>
              <div className="sleeve283">
                <strong>{title}</strong>
                <small>{counts[slug] ? counts[slug] + ' bản thu' : 'Chưa có bản thu'}</small>
              </div>
            </Link>
          )
        })}
      </nav>
      <nav className="themes283" aria-label="Nghe theo chủ đề">
        <b>Nghe theo chủ đề</b>
        {themes.map(([slug, title]) => (
          <Link
            key={slug}
            prefetch={false}
            aria-current={slug === selected ? 'page' : undefined}
            href={'/truyen-thanh?muc=' + slug}
          >
            {title}
          </Link>
        ))}
      </nav>
    </div>
  )
}
