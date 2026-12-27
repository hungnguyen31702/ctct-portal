'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Pause, Play, Newspaper } from 'lucide-react'
import { Label } from './Label'
type Story = {
  title: string
  href: string
  image?: string | null
  date: string
  tag: string
  slug: string
}
export function News({ pool }: { pool: Story[] }) {
  const slides = pool.slice(0, 5),
    [i, set] = useState(0),
    [paused, pause] = useState(false),
    [hover, h] = useState(false)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) pause(true)
  }, [])
  useEffect(() => {
    if (paused || hover || slides.length < 2) return
    const timer = setInterval(() => set((j) => (j + 1) % slides.length), 8000)
    return () => clearInterval(timer)
  }, [paused, hover, slides.length])
  const lead = slides[i] || slides[0]
  return (
    <div className="front32">
      <div
        className="hero32"
        onMouseEnter={() => h(true)}
        onMouseLeave={() => h(false)}
        onFocus={(e) => {
          if (e.target.tagName === 'A') pause(true)
        }}
      >
        <Link key={lead?.href} href={lead?.href || '/da-phuong-tien'}>
          {lead?.image && <img src={lead.image} alt="" />}
          <div>
            <small>
              {lead?.tag || 'Tư liệu ảnh và phim'}　·　{lead?.date || 'Lữ đoàn 283'}
            </small>
            <h1>
              <Label text={lead?.title || 'Hành trình 283'} />
            </h1>
            <b>{lead ? 'Đọc tin' : 'Khám phá'}　→</b>
          </div>
        </Link>
        {slides.length > 1 && (
          <div className="ctrl32">
            {slides.map((s, j) => (
              <button
                key={j}
                aria-label={'Tin ' + (j + 1)}
                aria-pressed={i === j}
                onClick={() => set(j)}
              />
            ))}
            <button aria-label={paused ? 'Tự chạy' : 'Dừng tự chạy'} onClick={() => pause(!paused)}>
              {paused ? <Play /> : <Pause />}
            </button>
            <button
              aria-label="Tin trước"
              onClick={() => set((i + slides.length - 1) % slides.length)}
            >
              <ChevronLeft />
            </button>
            <button aria-label="Tin sau" onClick={() => set((i + 1) % slides.length)}>
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      <section>
        <h2>
          Tin mới <Link href="/posts?muc=tat-ca">Xem tất cả →</Link>
        </h2>
        {pool
          .filter((p) => p !== lead)
          .slice(0, 4)
          .map((s) => (
            <Link className="latest32" key={s.href} href={s.href}>
              {s.image ? <img src={s.image} alt="" /> : <Newspaper />}
              <div>
                <small>{s.tag}</small>
                <b>
                  <Label text={s.title} />
                </b>
                <time>{s.date}</time>
              </div>
            </Link>
          ))}
        {pool.length < 2 && (
          <p>
            Chưa có thêm tin. <Link href="/da-phuong-tien">Xem tư liệu ảnh và phim →</Link>
          </p>
        )}
      </section>
    </div>
  )
}
export function Topics({ data }: { data: Story[] }) {
  const [topic, set] = useState('')
  const groups = [
    ['', 'Tất cả'],
    ['giao-duc-chinh-tri', 'Giáo dục chính trị'],
    ['phap-luat', 'Phổ biến pháp luật'],
    ['guong-dien-hinh', 'Gương điển hình'],
  ]
  const current = topic
    ? data.filter((x) => x.slug === topic)
    : [
        ...new Map(
          data
            .slice()
            .reverse()
            .map((x) => [x.slug, x]),
        ).values(),
      ]
  return (
    <section>
      <h2>Chuyên mục chính</h2>
      <div className="filters32">
        {groups.map(([v, t]) => (
          <button key={v} aria-pressed={topic === v} onClick={() => set(v)}>
            {t}
          </button>
        ))}
      </div>
      <div className="topics32">
        {current.slice(0, 3).map((s) => (
          <Link key={s.href} href={s.href}>
            {s.image && <img src={s.image} alt="" />}
            <b>
              <Label text={s.title} />
            </b>
          </Link>
        ))}
      </div>
      {!current.length && <p>Chưa có bài trong chuyên mục này.</p>}
      {topic && <Link href={'/posts?muc=' + topic}>Xem chuyên mục →</Link>}
    </section>
  )
}
export function Count({ n }: { n: number }) {
  const ref = useRef<HTMLElement>(null),
    [v, set] = useState(n)
  useEffect(() => {
    if (!ref.current || !n || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const ob = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        ob.disconnect()
        const start = performance.now()
        function step() {
          const t = Math.min(1, (performance.now() - start) / 700)
          set(Math.round(n * (1 - (1 - t) ** 3)))
          if (t < 1) frame = requestAnimationFrame(step)
        }
        step()
      }
    })
    ob.observe(ref.current)
    return () => {
      ob.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [n])
  return <b ref={ref}>{v}</b>
}
