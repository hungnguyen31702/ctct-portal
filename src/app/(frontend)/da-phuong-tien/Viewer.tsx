'use client'
import { useState, useRef, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, Maximize, Minimize } from 'lucide-react'
import type { Asset } from './catalog'
export function Viewer({ items, video, title }: { items: Asset[]; video: boolean; title: string }) {
  const [pos, setPos] = useState(0),
    [playing, setPlaying] = useState(false),
    [full, setFull] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const [fallback, setFallback] = useState(false)
  const count = items.length
  const active = items[pos]
  useEffect(() => {
    const sync = () => setFull(document.fullscreenElement === ref.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => {
      if (!document.hidden) setPos((i) => (i + 1) % count)
    }, 5000)
    return () => clearInterval(timer)
  }, [playing, count])
  function go(i: number) {
    setPlaying(false)
    setPos((i + count) % count)
  }
  async function screen() {
    if (fallback) {
      setFallback(false)
      return
    }
    try {
      if (full) await document.exitFullscreen()
      else await ref.current!.requestFullscreen()
    } catch {
      setFallback(true)
    }
  }
  return (
    <div
      className={'mx-stage' + (fallback ? ' mx-fallback' : '')}
      ref={ref}
      tabIndex={0}
      aria-label={title}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setFallback(false)
        if (e.target instanceof HTMLVideoElement) return
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          go(pos + (e.key === 'ArrowRight' ? 1 : -1))
        }
      }}
    >
      <div className="mx-tools">
        <span>
          {pos + 1} / {count}
        </span>
        {!video && count > 1 && (
          <button onClick={() => setPlaying(!playing)}>
            {playing ? <Pause /> : <Play />}
            {playing ? 'Tạm dừng' : 'Trình chiếu'}
          </button>
        )}
        <button onClick={screen}>
          {full || fallback ? <Minimize /> : <Maximize />}
          {full || fallback ? 'Thu nhỏ' : 'Toàn màn hình'}
        </button>
      </div>
      <div className="mx-screen">
        {count > 1 && (
          <button aria-label="Trước" onClick={() => go(pos - 1)}>
            <ChevronLeft />
          </button>
        )}
        {video ? (
          <video
            controls
            playsInline
            preload="metadata"
            key={active.src}
            src={active.src}
            aria-label={active.alt || title}
          />
        ) : (
          <img src={active.src} alt={active.alt || title} />
        )}
        {count > 1 && (
          <button aria-label="Tiếp" onClick={() => go(pos + 1)}>
            <ChevronRight />
          </button>
        )}
      </div>
      <p>{active.caption || title}</p>
      {count > 1 && (
        <div className="mx-strip">
          {items.map((m, i) => (
            <button
              key={i}
              aria-label={'Chọn ' + (i + 1)}
              aria-pressed={pos === i}
              onClick={() => go(i)}
            >
              {video ? 'Video ' + (i + 1) : <img src={m.src} alt="" loading="lazy" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
