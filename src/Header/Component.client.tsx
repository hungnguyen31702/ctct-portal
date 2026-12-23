'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Search, House, Radio, CalendarDays, Images } from 'lucide-react'
const links = [
  ['/', 'Trang chủ'],
  ['/posts', 'Tin đơn vị'],
  ['/diem-tin', 'Điểm tin tuần'],
  ['/tai-lieu', 'Tài liệu'],
  ['/truyen-thanh', 'Truyền thanh'],
  ['/kiem-tra', 'Kiểm tra'],
]
export function HeaderClient({ day }: { day: string }) {
  const path = usePathname()
  return (
    <header className="mast7">
      <div className="wrap7 top7">
        <Link href="/" className="brand7">
          <i />
          <div>
            <span>LỮ ĐOÀN PPK 283</span>
            <b>
              SỔ TAY SỐ <em>283</em>
            </b>
          </div>
        </Link>
        {path !== '/tra-cuu' && (
          <form action="/tra-cuu" role="search">
            <Search size={20} />
            <input
              type="search"
              name="q"
              maxLength={150}
              aria-label="Tra cứu toàn bộ"
              placeholder="Tìm văn bản, bài viết, chuyên đề, bản thu…"
              required
            />
            <button>Tìm kiếm</button>
          </form>
        )}
        <time>
          <CalendarDays size={17} />
          {day}
        </time>
      </div>
      <nav aria-label="Điều hướng chính">
        <div className="wrap7">
          {[...links, ['/da-phuong-tien', 'Ảnh & video']].map(([url, t], i) => (
            <Link
              key={url}
              href={url}
              aria-current={
                path === url || path.startsWith(url + '/') || (!i && path === '/home')
                  ? 'page'
                  : undefined
              }
            >
              {!i ? (
                <House size={17} />
              ) : i === 4 ? (
                <Radio size={18} />
              ) : i === 6 ? (
                <Images size={17} />
              ) : null}
              {t}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  )
}
