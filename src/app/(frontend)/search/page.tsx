import { Media } from '@/components/Media'
import { findArticles, validDate } from '@/ctct/findArticles'
import { plainText } from '@/ctct/vietnamese'
import config from '@payload-config'
import { getPayload } from 'payload'
import Link from 'next/link'
import {
  Search,
  RotateCcw,
  CalendarDays,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import './tra-cuu.css'

export const metadata = { title: 'Tra cứu bài viết | Công tác chính trị' }
type Args = { searchParams: Promise<Record<string, string | string[] | undefined>> }
const displayDate = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Asia/Ho_Chi_Minh',
})

export default async function Page({ searchParams }: Args) {
  const params = await searchParams
  const get = (key: string) => {
    const v = params[key]
    return typeof v === 'string' ? v.trim().slice(0, 160) : ''
  }
  const q = get('q'),
    category = get('category'),
    from = get('from'),
    to = get('to')
  const oldest = get('sort') === 'oldest'
  const page = /^[1-9]\d{0,5}$/.test(get('p')) ? Number(get('p')) : 1
  const payload = await getPayload({ config })
  const { docs: categories } = await payload.find({
    collection: 'categories',
    depth: 0,
    sort: 'title',
    pagination: false,
    limit: 0,
    overrideAccess: false,
    select: { title: true },
  })
  const chosen = categories.find((c) => String(c.id) === category)
  const error =
    !validDate(from) || !validDate(to)
      ? 'Ngày không hợp lệ. Vui lòng chọn lại ngày.'
      : from && to && from > to
        ? 'Ngày bắt đầu phải trước hoặc trùng ngày kết thúc.'
        : category && !chosen
          ? 'Chuyên mục này không còn có sẵn. Vui lòng chọn lại.'
          : q && !plainText(q)
            ? 'Hãy nhập từ khóa có chữ hoặc số.'
            : ''
  const result = error ? null : await findArticles(payload, { q, category, from, to, page, oldest })
  const total = result?.totalDocs ?? 0
  const href = (n: number) => {
    const url = new URLSearchParams()
    for (const [k, v] of Object.entries({ q, category, from, to, sort: oldest ? 'oldest' : '' }))
      if (v) url.set(k, v)
    if (n > 1) url.set('p', String(n))
    return url.size ? '/search?' + url.toString() : '/search'
  }
  return (
    <div className="ct-wrap tra">
      <Link className="tra-back" href="/">
        Trang chủ
      </Link>
      　/　Tra cứu
      <h1>Tra cứu bài viết</h1>
      <form action="/search" method="get" key={href(1)}>
        <label className="tra-q">
          Từ khóa
          <input
            type="search"
            name="q"
            defaultValue={q}
            maxLength={160}
            placeholder="Nhập từ khóa có dấu hoặc không dấu"
          />
        </label>
        <label className="tra-cat">
          Chuyên mục
          <select name="category" defaultValue={category}>
            <option value="">Tất cả chuyên mục</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Từ ngày
          <input type="date" name="from" defaultValue={validDate(from) ? from : ''} />
        </label>
        <label>
          Đến ngày
          <input type="date" name="to" defaultValue={validDate(to) ? to : ''} />
        </label>
        <label>
          Thứ tự
          <select name="sort" defaultValue={oldest ? 'oldest' : 'newest'}>
            <option value="newest">Mới nhất trước</option>
            <option value="oldest">Cũ nhất trước</option>
          </select>
        </label>
        <div className="tra-go">
          <a href="/search">
            <RotateCcw size={15} />
            Xóa lọc
          </a>
          <button type="submit">
            <Search size={18} />
            Tìm kiếm
          </button>
        </div>
      </form>
      {error ? (
        <div role="alert" className="tra-empty">
          {error}
        </div>
      ) : (
        <>
          <div className="tra-count">
            <h2>
              {total} bài viết{q ? ' cho “' + q + '”' : ''}
            </h2>
            {result && result.totalPages > 1 && page <= result.totalPages && (
              <span>
                Trang {page}/{result.totalPages}
              </span>
            )}
          </div>
          {!total ? (
            <div className="tra-empty">
              Không tìm thấy bài viết phù hợp. Hãy thử từ khóa ngắn hơn hoặc mở rộng khoảng ngày.{' '}
              <a href="/search">Xem tất cả bài viết</a>
            </div>
          ) : !result?.docs.length ? (
            <div className="tra-empty">
              Trang này không còn kết quả. <Link href={href(1)}>Về đầu danh sách</Link>
            </div>
          ) : (
            result.docs.map((post) => {
              const image = post.meta?.image || post.heroImage
              const desc = post.meta?.description?.trim()
              const names = post.categories
                ?.flatMap((c) => (c && typeof c === 'object' ? [c.title] : []))
                .join(' · ')
              return (
                <Link key={post.id} className="tra-row" href={'/posts/' + post.slug}>
                  <div className="ct-photo">
                    {image && typeof image === 'object' && (
                      <Media resource={image} fill size="(max-width: 650px) 32vw, 210px" />
                    )}
                  </div>
                  <div>
                    <div className="tra-meta">
                      {names && <b>{names}</b>}
                      {post.publishedAt && (
                        <time dateTime={post.publishedAt}>
                          <CalendarDays size={14} />
                          {displayDate.format(new Date(post.publishedAt))}
                        </time>
                      )}
                    </div>
                    <h3>{post.title}</h3>
                    {desc && desc !== post.title.trim() && <p>{desc}</p>}
                  </div>
                  <ArrowRight size={21} />
                </Link>
              )
            })
          )}
          {result && result.totalPages > 1 && page <= result.totalPages && (
            <nav aria-label="Trang kết quả" className="tra-pages">
              {result.hasPrevPage && (
                <Link href={href(page - 1)}>
                  <ChevronLeft size={16} />
                  Trang trước
                </Link>
              )}
              {result.hasNextPage && (
                <Link href={href(page + 1)}>
                  Trang sau
                  <ChevronRight size={16} />
                </Link>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  )
}
