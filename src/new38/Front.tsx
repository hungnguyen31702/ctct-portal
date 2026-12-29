'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  Radio,
  TriangleAlert,
  Medal,
  Bookmark,
  Check,
  Newspaper,
} from 'lucide-react'
import { Label } from '@/edition32/Label'
type Story = {
  id: number
  title: string
  date: string
  tag: string
  href: string
  image?: string | null
  minutes: number
  summary: string
}
function short(title: string) {
  const t = title.replace(/^\[MẪU 283\]\s*/i, '')
  return (
    t.match(
      /Ngày hội văn hóa|Sinh hoạt chính trị|Huấn luyện dã ngoại|Gặp mặt thành công|Hội thi bí thư|Trò chơi dân gian|Dọn trường lớp/i,
    )?.[0] || t.split(' ').slice(0, 5).join(' ')
  )
}
function Thumb({ s }: { s: Story }) {
  return s.image ? (
    <img alt="" src={s.image} />
  ) : (
    <span className="paper38">
      <Newspaper />
      {s.tag}
    </span>
  )
}
function Card({ s }: { s: Story }) {
  const r = useRouter(),
    [peek, set] = useState(false),
    [saved, save] = useState(false),
    timer = useRef(0)
  const key = '283:bookmark:' + s.id
  function stop() {
    clearTimeout(timer.current)
    set(false)
  }
  function start() {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      set(true)
      r.prefetch(s.href)
    }, 350)
  }
  useEffect(() => {
    try {
      save(!!localStorage.getItem(key))
    } catch {}
    return () => clearTimeout(timer.current)
  }, [key])
  function bookmark() {
    try {
      if (saved) localStorage.removeItem(key)
      else localStorage.setItem(key, s.href)
      save(!saved)
    } catch {
      window.prompt('Sao chép liên kết bài viết', location.origin + s.href)
    }
  }
  return (
    <article
      data-story={s.id}
      onMouseEnter={start}
      onMouseLeave={stop}
      onFocus={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) start()
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) stop()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') stop()
      }}
    >
      <Link href={s.href} prefetch={false}>
        <div>
          <Thumb s={s} />
        </div>
        <b>
          <Label text={s.title} />
        </b>
        <p>{s.summary || s.date}</p>
        <small>Chi tiết　→</small>
      </Link>
      {peek && (
        <div className="pop39">
          <div>
            <Thumb s={s} />
            <small>★　{s.tag}</small>
            <strong>{s.title}</strong>
            <time>
              {s.date}　·　{s.minutes} phút đọc　·　Lữ đoàn 283
            </time>
            <p>{s.summary || s.tag}</p>
            <footer>
              <Link href={s.href}>Đọc nguyên bản →</Link>
              <button aria-pressed={saved} onClick={bookmark}>
                {saved ? <Check /> : <Bookmark />}
                {saved ? 'Đã lưu' : 'Lưu bài'}
              </button>
            </footer>
          </div>
        </div>
      )}
    </article>
  )
}
function Recent({ x }: { x: Story }) {
  const r = useRouter()
  return (
    <Link
      onMouseEnter={() => r.prefetch(x.href)}
      onFocus={() => r.prefetch(x.href)}
      prefetch={false}
      data-story={x.id}
      className="recent38"
      href={x.href}
    >
      <div>
        <b>
          <Label text={x.title} />
        </b>
        <p>
          {x.date} · {x.summary || x.tag}
        </p>
      </div>
      <Thumb s={x} />
    </Link>
  )
}
export function Front({
  stories,
  episode,
  overdue,
}: {
  stories: Story[]
  episode?: { title: string; id: string }
  overdue: string[]
}) {
  const [idx, set] = useState(0),
    [pause, toggle] = useState(false),
    [hover, h] = useState(false)
  const slides = stories.slice(0, 4),
    i = idx % Math.max(slides.length, 1),
    s = slides[i],
    n = slides.length
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) toggle(true)
  }, [])
  if (!s)
    return (
      <p>
        Chưa có tin đơn vị. <Link href="/diem-tin">Mở điểm tin tuần →</Link>
      </p>
    )
  return (
    <div className="front38">
      <div
        className="lead38"
        onMouseEnter={() => h(true)}
        onMouseLeave={() => h(false)}
        onFocus={(e) => {
          if (e.target.matches(':focus-visible')) h(true)
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) h(false)
        }}
        data-stop={pause || hover}
      >
        <h2>
          ★　Tiêu điểm 0{i + 1}/0{n}　·　{s.tag}
        </h2>
        <div className="film38">
          {slides.map((x, j) => (
            <div key={x.id} data-on={j === i} aria-hidden={j !== i}>
              <Thumb s={x} />
            </div>
          ))}
          <Link data-story={s.id} href={s.href}>
            <strong>
              <Label text={s.title} />
            </strong>
            <time>
              {s.date}　·　Lữ đoàn 283　·　{s.minutes} phút đọc
            </time>
          </Link>
          {n > 1 && (
            <nav>
              <button aria-label="Tin trước" onClick={() => set((i + n - 1) % n)}>
                <ArrowLeft />
              </button>
              <button aria-label={pause ? 'Tự chạy' : 'Tạm dừng'} onClick={() => toggle(!pause)}>
                {pause ? <Play /> : <Pause />}
              </button>
              <button aria-label="Tin sau" onClick={() => set((i + 1) % n)}>
                <ArrowRight />
              </button>
            </nav>
          )}
        </div>
        <div className="strip38">
          {slides.map((x, j) => (
            <button key={x.id} aria-pressed={i === j} title={x.title} onClick={() => set(j)}>
              0{j + 1}. {short(x.title)}
              {i === j && n > 1 && <i onAnimationEnd={() => set((i + 1) % n)} />}
            </button>
          ))}
        </div>
        <div className="cards38">
          {slides
            .filter((x) => x !== s)
            .map((x) => (
              <Card s={x} key={x.id} />
            ))}
        </div>
      </div>
      <aside>
        <h2>●　Nhịp sống đơn vị　·　Trực tuyến</h2>
        <Link
          className="pulse38"
          href={episode ? '/truyen-thanh?so=' + episode.id : '/truyen-thanh'}
        >
          <Radio />
          <b>Lịch phát thanh hôm nay</b>
          <span>
            Chương trình mới nhất
            <br />
            •　{episode?.title || 'Mở phòng nghe →'}
          </span>
        </Link>
        <Link className="pulse38" href="/dan-van">
          <TriangleAlert />
          <b>Nhắc hạn dân vận</b>
          <span>
            {overdue.length
              ? overdue.length +
                ' hồ sơ cần kiểm chứng · ' +
                [...new Set(overdue)].filter(Boolean).join(', ')
              : 'Theo dõi các mốc 3, 6 và 12 tháng'}
            <br />
            <em>Kiểm tra ngay →</em>
          </span>
        </Link>
        <Link className="pulse38" href="/hanh-trinh-283?tab=tieu-doan-3">
          <Medal />
          <b>Di sản Tiểu đoàn 3 · Trận địa NVX →</b>
          <span>Truyền thống “Nhằm thẳng quân thù, bắn!”</span>
        </Link>
        <h2>Tin mới nhất</h2>
        {stories.slice(4).map((x) => (
          <Recent key={x.id} x={x} />
        ))}{' '}
        <Link href="/posts?muc=tat-ca">Xem tất cả tin tức →</Link>
      </aside>
    </div>
  )
}
