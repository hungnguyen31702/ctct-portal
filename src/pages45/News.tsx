'use client'
import { useState, useRef, useEffect } from 'react'
import { Eye, Printer, Star } from 'lucide-react'
import Link from 'next/link'
import { Scale45 } from './Radio'
import './press.css'
type Row = {
  title: string
  href: string
  tags: string[]
  src: string
  desc: string
  day: string
  minutes: number
}
const topics = [
  'Tất cả',
  'Huấn luyện',
  'Văn hóa – Thể thao',
  'Công tác Đảng',
  'Dân vận',
  'Gương sáng',
]
const match = [
  /huấn luyện|diễn tập|thao trường/i,
  /văn h[oó]a|thể thao|hội sách|trò chơi|văn nghệ/i,
  /chi bộ|đảng|bí thư/i,
  /dân vận|giúp dân|bão|bà con|địa phương/i,
  /gương|điển hình|tiêu biểu/i,
]
const tag = (x: Row) =>
  topics[1 + match.findIndex((r) => r.test(x.title + ' ' + x.tags.join(' ')))] || 'Tin đơn vị'
const unit = (x: Row) =>
  (x.title + ' ' + x.desc).match(/(?:Tiểu đoàn|Đại đội|Trung đội|Lữ đoàn)\s+\d+/i)?.[0] || ''
const date = (s: string) => s.split('-').reverse().join('/')
export function News45({ rows, page, category }: { rows: Row[]; page: number; category?: string }) {
  const [key, filter] = useState(0),
    [place, set] = useState(''),
    [asc, order] = useState(false),
    [n, go] = useState(Math.max(1, page)),
    [peek, show] = useState<Row>(),
    [popular, rank] = useState<Row[]>([])
  const [saved, book] = useState<{ title: string; href: string }[]>([])
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    try {
      book(
        Object.keys(localStorage)
          .filter((k) => k.startsWith('saved45:'))
          .map((k) => JSON.parse(localStorage.getItem(k) || 'null'))
          .filter(
            (x) =>
              typeof x?.title === 'string' &&
              typeof x?.href === 'string' &&
              x.href.startsWith('/posts/'),
          ),
      )
      const stats = JSON.parse(localStorage.getItem('reads45') || '{}')
      const count = (x: Row) =>
        stats[x.href]?.filter((t: number) => t > Date.now() - 604800000).length || 0
      rank(
        rows
          .filter(count)
          .sort((a, b) => count(b) - count(a))
          .slice(0, 4),
      )
    } catch {}
  }, [rows])
  const list = rows.filter(
    (x) =>
      (!key || match[key - 1].test(x.title + ' ' + x.tags.join(' '))) &&
      (!place || unit(x) === place),
  )
  if (asc) list.reverse()
  const total = Math.ceil(list.length / 4),
    current = Math.max(1, Math.min(total, n)),
    units = Array.from(new Set(rows.map(unit).filter(Boolean)))
  return (
    <div className="press45 news45">
      <Scale45 />
      <small>SỔ TAY SỐ 283　/　TIN TỨC &amp; HOẠT ĐỘNG</small>
      <h1>
        {category || 'Tin đơn vị'} <small>TIN TỨC ĐƠN VỊ</small>
      </h1>
      <section className="filter45">
        {topics.map((s, i) => (
          <button
            key={s}
            aria-pressed={i === key}
            onClick={() => {
              filter(i)
              go(1)
            }}
          >
            {s}
          </button>
        ))}
        <select
          aria-label="Đơn vị"
          value={place}
          onChange={(e) => {
            set(e.target.value)
            go(1)
          }}
        >
          <option value="">Tất cả đơn vị</option>
          {units.map((u) => (
            <option key={u}>{u}</option>
          ))}
        </select>
        <select
          aria-label="Sắp xếp"
          onChange={(e) => {
            order(e.target.selectedIndex === 1)
            go(1)
          }}
        >
          <option>Mới nhất</option>
          <option>Cũ nhất</option>
        </select>
      </section>
      <div className="feed45">
        <div>
          {!list.length && (
            <p>
              Chưa có bài phù hợp. <Link href="/posts?muc=tat-ca">Xem toàn bộ tin →</Link>
            </p>
          )}
          {list.slice(current * 4 - 4, current * 4).map((x, i) => (
            <article key={x.href}>
              <Link href={x.href}>
                <img src={x.src || '/sky283.svg'} alt="" />
              </Link>
              <div>
                <small>
                  {!i ? '★　TIÊU ĐIỂM ĐƠN VỊ　·　' : ''}
                  {tag(x) === 'Tất cả' ? x.tags[0] || 'Tin đơn vị' : tag(x)}
                </small>
                <Link href={x.href}>{x.title}</Link>
                <span>
                  {[date(x.day), unit(x), x.minutes + ' phút đọc'].filter(Boolean).join('　·　')}
                </span>
                <p>{x.desc}</p>
                <div>
                  <Link href={x.href}>Đọc bài　→</Link>
                  <button
                    onClick={() => {
                      show(x)
                      ref.current?.showModal()
                    }}
                  >
                    <Eye /> Xem nhanh
                  </button>
                </div>
              </div>
            </article>
          ))}
          <nav>
            {current > 1 && <button onClick={() => go(current - 1)}>← Trước</button>}
            {Array.from({ length: total }, (_, i) => i + 1)
              .filter((i) => Math.abs(i - current) < 3 || i === 1 || i === total)
              .map((i) => (
                <button
                  key={i}
                  aria-current={current === i ? 'page' : undefined}
                  onClick={() => go(i)}
                >
                  {i}
                </button>
              ))}
            {current < total && <button onClick={() => go(current + 1)}>Sau →</button>}
          </nav>
          <Link href="/posts?muc=tat-ca">Tất cả bài viết</Link>　
          <Link href="/posts?muc=giao-duc-chinh-tri">Giáo dục chính trị</Link>　
          <Link href="/posts?muc=phap-luat">Pháp luật</Link>　
          <Link href="/posts?muc=guong-dien-hinh">Gương điển hình</Link>　
          <Link href="/truyen-thanh">Truyền thanh →</Link>
        </div>
        <aside>
          <section>
            <small>
              <Star /> {popular.length ? 'Đọc nhiều tuần này · Máy này' : 'Tin mới nhất'}
            </small>
            {(popular.length ? popular : rows.slice(0, 4)).map((x, i) => (
              <Link key={x.href} href={x.href}>
                <b>{i + 1}</b>
                {x.title}
              </Link>
            ))}
          </section>
          <section>
            <small>★　Chủ đề nổi bật</small>
            {[
              'Tiểu đoàn 3',
              'Trận địa NVX',
              'Quân khu 4',
              'Chuyển đổi số',
              'Dân vận khéo',
              'Thao trường',
            ].map((t) => (
              <Link
                key={t}
                href={'/tra-cuu?q=' + encodeURIComponent(t.replace('NVX', 'Nguyễn Viết Xuân'))}
              >
                #{t}
              </Link>
            ))}
          </section>
          <section>
            <small>♛　Di sản Lữ đoàn 283</small>
            <h3>Di sản Tiểu đoàn 3 · Trận địa Nguyễn Viết Xuân</h3>Truyền thống “Nhằm thẳng quân
            thù, bắn!”<Link href="/hanh-trinh-283?tab=tieu-doan-3">Khám phá di sản →</Link>
          </section>
          <section>
            <small>▤　Tổng hợp tuần</small>
            <h3>Điểm tin tuần này</h3>
            <Link href="/diem-tin">
              Xem bản in A4 <Printer />
            </Link>
          </section>
          {saved.length > 0 && (
            <section>
              <small>Đã lưu trên máy này</small>
              {saved.map((a) => (
                <Link key={a.href} href={a.href}>
                  {a.title} →<br />
                </Link>
              ))}
            </section>
          )}
        </aside>
      </div>
      <dialog ref={ref} aria-label="Xem nhanh">
        <button onClick={() => ref.current?.close()}>Đóng ×</button>
        {peek && (
          <>
            <h2>{peek.title}</h2>
            {peek.src && <img src={peek.src} alt="" />}
            <p>{peek.desc}</p>
            <Link href={peek.href}>Đọc bài →</Link>
          </>
        )}
      </dialog>
    </div>
  )
}
