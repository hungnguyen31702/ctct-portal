'use client'
import { useState, useRef, useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { Eye, X, Printer, Headphones, ArrowRight, Star } from 'lucide-react'
import type { Story } from '@/pages45/data'
import './peek.css'

export function Peek({
  item,
  date,
  group,
  close,
}: {
  item: Story
  date: string
  group: string
  close: () => void
}) {
  const panel = useRef<HTMLDialogElement>(null),
    scroll = useRef<HTMLDivElement>(null)
  const [short, change] = useState(false),
    [broken, fail] = useState(false)
  const info = item.preview,
    body = (info?.body || item.summary).replace(/\s+/g, ' ').trim()
  const sentences = body.split(/(?<=[.!?…])\s+(?=[A-ZÀ-Ỹ0-9“])/u).filter(Boolean)
  const points = Array.from(new Set(sentences)).slice(0, 3)
  const clip = (s: string, n: number) =>
    s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…'
  useLayoutEffect(() => {
    const d = panel.current!,
      el = document.documentElement,
      original = el.style.overflow
    const x = scrollX,
      y = scrollY,
      prior = document.activeElement
    const fit = () => {
      const top = Math.max(
        0,
        document.querySelector('.mast32 nav')?.getBoundingClientRect().bottom || 0,
      )
      const bottom = Math.max(
        0,
        innerHeight -
          (document.querySelector('.bar39')?.getBoundingClientRect().top ?? innerHeight),
      )
      const full = innerWidth < 780 || innerHeight - top - bottom < 380
      d.style.setProperty('--top46', (full ? 0 : top) + 'px')
      d.style.setProperty('--bt46', (full ? 0 : bottom) + 'px')
    }
    fit()
    el.style.overflow = 'hidden'
    d.showModal()
    window.addEventListener('resize', fit)
    return () => {
      window.removeEventListener('resize', fit)
      el.style.overflow = original
      d.close()
      if (prior instanceof HTMLElement) prior.focus({ preventScroll: true })
      window.scrollTo({ left: x, top: y, behavior: 'instant' })
    }
  }, [])
  return createPortal(
    <dialog
      ref={panel}
      className="peek46"
      aria-labelledby="headline46"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <section>
        <div className="tools46">
          <strong>
            <Eye /> XEM NHANH <span> · GIỮ NGUYÊN VỊ TRÍ CUỘN</span>
          </strong>
          <div>
            {['Tóm tắt', 'Bản rút gọn'].map((name, i) => (
              <button
                key={i}
                aria-pressed={short === !!i}
                onClick={() => {
                  change(!!i)
                  scroll.current?.scrollTo(0, 0)
                }}
              >
                {!i && <Star />} {name}
              </button>
            ))}
          </div>
          <button aria-label="Đóng xem nhanh" onClick={close}>
            <X />
          </button>
        </div>
        <div className="inside46" ref={scroll}>
          {info?.image && !broken && (
            <figure>
              <img onError={() => fail(true)} src={info.image} alt={info.caption || item.title} />
              {info.caption && <figcaption>{info.caption}</figcaption>}
            </figure>
          )}
          <strong>★　{group.toUpperCase()}</strong>
          <h2 id="headline46">{item.title}</h2>
          <div className="meta46">
            {[date, info?.author, info?.minutes && info.minutes + ' phút đọc']
              .filter(Boolean)
              .join(' · ')}
          </div>
          {body && (
            <>
              <h3>{short ? 'Bản rút gọn' : 'Ý chính & Điểm nổi bật'}</h3>
              {short ? (
                <p>{clip(body, 1600)}</p>
              ) : (
                <ul>
                  {points.map((s, i) => (
                    <li key={i}>{clip(s, 240)}</li>
                  ))}
                </ul>
              )}
            </>
          )}
          {info?.radio && (
            <Link className="listen46" href={info.radio.href}>
              <Headphones />
              <div>
                <small>
                  {item.kind === 1 ? 'Nghe bản thu' : 'Có bản thu truyền thanh liên quan'}
                </small>
                {info.radio.title}　→
              </div>
            </Link>
          )}
          {item.links
            .filter(([l]) => l !== 'Nghe bản tin')
            .map(([l, u]) => (
              <Link className="extra46" key={l} href={u}>
                {l} ↗
              </Link>
            ))}
        </div>
        <div className="foot46">
          <button onClick={() => window.print()}>
            <Printer /> In mục này
          </button>
          <Link href={item.href}>
            {item.href.startsWith('/tai-lieu/') ? 'Mở tài liệu' : 'Mở toàn bài'} <ArrowRight />
          </Link>
        </div>
      </section>
    </dialog>,
    document.body,
  )
}
