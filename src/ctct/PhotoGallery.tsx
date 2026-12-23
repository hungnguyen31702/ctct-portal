'use client'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Images,
  Maximize2,
  Pause,
  Play,
  X,
} from 'lucide-react'
import type { Media as Picture } from '@/payload-types'
import { Media } from '@/components/Media'
import { focus } from './focus'

import { words } from './portalLabel'
export function PhotoGallery({ pictures, home }: { pictures: Picture[]; home: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [visible, setVisible] = useState(false)
  const count = pictures.length
  const pos = index % count
  const active = pictures[pos]
  const describe = (p: Picture) => words(p.caption?.root) || p.alt || ''
  const open = (i: number) => {
    setIndex(i)
    setPlaying(false)
    setVisible(true)
    ref.current?.showModal()
  }
  const step = (delta: number) => {
    setPlaying(false)
    setIndex((prev) => (prev + delta + count) % count)
  }
  useEffect(() => {
    if (!visible || !playing || count < 2) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((v) => (v + 1) % count)
    }, 4500)
    return () => clearInterval(timer)
  }, [playing, visible, count])
  if (!active) return null
  const single = count === 1
  const limit = home ? 6 : count
  return (
    <section className="ct-wrap ct-gallery" aria-label="Hình ảnh hoạt động">
      {single ? (
        <button type="button" className="ct-snapshot" onClick={() => open(0)}>
          <span className="ct-gpic" style={focus(active)}>
            <Media htmlElement={null} resource={active} fill size="(max-width:650px) 92vw, 520px" />
          </span>
          <span className="ct-snapcopy">
            <span>
              <Images size={18} /> Hình ảnh hoạt động
            </span>
            {describe(active) && <strong>{describe(active)}</strong>}
            <span>
              Xem ảnh đầy đủ <ArrowRight size={17} />
            </span>
          </span>
        </button>
      ) : (
        <>
          <div className="ct-ghead">
            <h2>Hình ảnh hoạt động</h2>
            <button onClick={() => open(0)} type="button">
              Xem {count} ảnh <ArrowRight size={16} />
            </button>
          </div>
          <div className="ct-tiles">
            {pictures.slice(0, limit).map((pic, i) => (
              <button
                key={i}
                type="button"
                className="ct-gpic"
                style={focus(pic)}
                onClick={() => open(i)}
                aria-label={'Mở ảnh ' + (i + 1) + ' ' + describe(pic)}
              >
                <Media
                  resource={pic}
                  htmlElement={null}
                  fill
                  size="(max-width:650px) 48vw, 420px"
                />
                {i === limit - 1 && count > limit ? (
                  <b>+{count - limit}</b>
                ) : (
                  <Maximize2 size={18} />
                )}
              </button>
            ))}
          </div>
        </>
      )}
      <dialog
        ref={ref}
        className="ct-viewer"
        aria-label="Xem ảnh"
        onClose={() => {
          setVisible(false)
          setPlaying(false)
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault()
            step(e.key === 'ArrowRight' ? 1 : -1)
          }
        }}
      >
        {visible && (
          <>
            <div className="ct-vbar">
              <span>
                {pos + 1} / {count}
              </span>
              {count > 1 && (
                <button type="button" onClick={() => setPlaying(!playing)}>
                  {playing ? <Pause size={18} /> : <Play size={18} />}
                  {playing ? 'Tạm dừng' : 'Trình chiếu'}
                </button>
              )}
              <button type="button" aria-label="Đóng" onClick={() => ref.current?.close()}>
                <X />
              </button>
            </div>
            <div
              className="ct-vframe"
              onTouchStart={(e) => {
                touch.current =
                  e.touches.length === 1
                    ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
                    : null
              }}
              onTouchEnd={(e) => {
                if (!touch.current) return
                const dx = e.changedTouches[0].clientX - touch.current.x
                const dy = e.changedTouches[0].clientY - touch.current.y
                if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1)
                touch.current = null
              }}
            >
              <Media
                key={active.id}
                resource={active}
                fill
                size="(max-width:700px) calc(100vw - 20px), calc(100vw - 40px)"
                loading="eager"
              />
              {count > 1 && (
                <>
                  <button type="button" aria-label="Ảnh trước" onClick={() => step(-1)}>
                    <ChevronLeft />
                  </button>
                  <button type="button" aria-label="Ảnh sau" onClick={() => step(1)}>
                    <ChevronRight />
                  </button>
                </>
              )}
            </div>
            <p aria-live={playing ? 'off' : 'polite'}>{describe(active)}</p>
          </>
        )}
      </dialog>
    </section>
  )
}
