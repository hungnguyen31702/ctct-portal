'use client'
import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, ChevronRight, GalleryHorizontalEnd, Star } from 'lucide-react'
import { Label } from '@/edition32/Label'
import type { Asset } from '@/app/(frontend)/da-phuong-tien/catalog'
type Moment = {
  id: string
  title: string
  info: string
  date: string
  event: boolean
  source: string
  photos: Asset[]
  total: number
  video?: string
  tags: string[]
}
export function Exhibit({ events }: { events: Moment[] }) {
  const [index, set] = useState(0)
  const rail = useRef<HTMLDivElement>(null)
  const e = events[index]
  function show(i: number) {
    if (i < 0 || i >= events.length) return
    set(i)
    history.replaceState(null, '', '#' + events[i].id)
  }
  useEffect(() => {
    const read = () => {
      const n = events.findIndex((x) => '#' + x.id === location.hash)
      set(Math.max(n, 0))
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [events])
  useEffect(() => {
    const el = rail.current,
      button = el?.querySelector<HTMLElement>('[aria-current="step"]')
    if (el && button)
      el.scrollTop = button.offsetTop - el.clientHeight / 2 + button.offsetHeight / 2
    function keys(ev: KeyboardEvent) {
      if (
        ev.altKey ||
        ev.ctrlKey ||
        ev.metaKey ||
        document.querySelector('dialog[open]') ||
        (ev.target as Element)?.closest('input,select,textarea,video')
      )
        return
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
        ev.preventDefault()
        show(index + (ev.key === 'ArrowRight' ? 1 : -1))
      }
    }
    document.addEventListener('keydown', keys)
    return () => document.removeEventListener('keydown', keys)
  }, [index, events])
  if (!e)
    return (
      <div className="museum34">
        <div className="empty34">
          <h1>Hành trình 283</h1>
          <p>Chưa có tư liệu được xuất bản.</p>
          <Link href="/posts">Xem tin đơn vị →</Link>
        </div>
      </div>
    )
  const [year, month, day] = e.date.split('-'),
    y = Number(year)
  const period =
    y < 1965
      ? 'Trước 1965'
      : y <= 1975
        ? 'Chương I · 1965 – 1975'
        : y <= 1989
          ? 'Chương II · 1976 – 1989'
          : y <= 2015
            ? 'Chương III · 1990 – 2015'
            : 'Chương IV · 2016 – nay'
  const photo = e.photos.at(0),
    second = e.photos.at(1)
  const next = events[index + 1]
  const preview = photo && !second && next?.photos[0]
  const detail = '/da-phuong-tien?xem=' + encodeURIComponent(e.id)
  const [description, quote] = e.info.split(/\s*\|\s*Trích dẫn\s*:\s*/i)
  return (
    <section className="museum34" aria-label="Hành trình 283">
      <div className="stage34">
        <article key={e.id} aria-live="polite">
          <div className="kicker34">
            <Star size={15} fill="currentColor" /> Hành trình 283　/　{period}
          </div>
          <div className="year34" aria-hidden>
            {year}
          </div>
          <h1>
            <Label text={e.title} />
          </h1>
          <div className="date34">
            {!e.event && 'Ngày đăng · '}
            {day} tháng {Number(month)}, {year}
          </div>
          {description && <p>{description}</p>}
          {quote && <blockquote>{quote}</blockquote>}
          <div className="browse34">
            <Link href={detail}>
              <GalleryHorizontalEnd size={18} /> Xem tư liệu <ArrowRight size={16} />
            </Link>
            <Link href="/da-phuong-tien">Tất cả tư liệu ↗</Link>
          </div>
          <div className="tags34">
            {e.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
            <Link href={e.source}>Bài gốc ↗</Link>
          </div>
        </article>
        <figure key={'p' + e.id} className={second || preview ? 'pair34' : ''}>
          {photo ? (
            <Link href={detail} className="print34">
              <img src={photo.src} alt={photo.alt || e.title} />
            </Link>
          ) : (
            <video controls preload="metadata" src={e.video} />
          )}
          <figcaption>
            {photo?.caption || photo?.alt || e.title}
            <small>
              {e.total ? e.total + ' ảnh' : ''}
              {e.video ? '  ·  Video' : ''}
            </small>
          </figcaption>
          {preview && (
            <button className="inset34" title={next.title} onClick={() => show(index + 1)}>
              <img src={preview.src} alt={next.title} />
              <span>Mốc sau · {next.date.slice(0, 4)} →</span>
            </button>
          )}
          {second && (
            <Link className="inset34" href={detail}>
              <img src={second.src} alt={second.alt || e.title} />
            </Link>
          )}
        </figure>
        <aside>
          <div ref={rail} className="rail34">
            {events.map((m, j) => (
              <button
                key={m.id}
                title={m.title}
                onClick={() => show(j)}
                aria-current={index === j ? 'step' : undefined}
              >
                <b>{m.date.slice(0, 4)}</b>
                <span>{m.title.replace(/^\[MẪU 283\]\s*/i, '')}</span>
              </button>
            ))}
          </div>
          <div className="steps34">
            <button aria-label="Mốc trước" disabled={!index} onClick={() => show(index - 1)}>
              <ChevronLeft size={17} />
            </button>
            {index + 1} / {events.length}
            <button
              aria-label="Mốc sau"
              disabled={index === events.length - 1}
              onClick={() => show(index + 1)}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </aside>
      </div>
    </section>
  )
}
