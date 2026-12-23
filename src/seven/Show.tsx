'use client'
import { useEffect, useRef, useState } from 'react'
import { Presentation, Printer, ChevronRight, ChevronLeft, X, Maximize } from 'lucide-react'
import type { ChuyenDe } from '@/payload-types'
export default function Show({
  title,
  slides,
  audio,
  exam,
}: {
  title: string
  slides: ChuyenDe['slides']
  audio?: string | null
  exam?: number
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [at, go] = useState(0),
    [start, begin] = useState(0),
    [time, tick] = useState(0),
    [warning, warn] = useState('')
  const s = slides[at],
    last = at === slides.length - 1
  useEffect(() => {
    if (!start) return
    const t = setInterval(() => tick(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(t)
  }, [start])
  function move(i: number) {
    dialog.current?.querySelector('audio')?.pause()
    go(Math.max(0, Math.min(slides.length - 1, i)))
    warn('')
  }
  function open(i: number) {
    document.querySelectorAll('audio').forEach((a) => a.pause())
    move(i)
    tick(0)
    begin(Date.now())
    dialog.current?.showModal()
  }
  function close() {
    dialog.current?.querySelector('audio')?.pause()
    if (document.fullscreenElement === dialog.current)
      void document.exitFullscreen().catch(() => {})
    begin(0)
    dialog.current?.close()
  }
  return (
    <>
      <div className="tools7">
        <button onClick={() => open(0)}>
          <Presentation /> Trình chiếu
        </button>
        <button onClick={() => window.print()}>
          <Printer /> In kế hoạch
        </button>
      </div>
      <header>
        <h2>Nội dung buổi học</h2>
      </header>
      {slides.map((v, i) => (
        <details key={i}>
          <summary>
            {i + 1}. {v.heading} <time>{v.minutes} phút</time>
          </summary>
          <p>{v.body}</p>
          {v.reference && <p>Nguồn · {v.reference}</p>}
          <button onClick={() => open(i)}>Chiếu từ đây →</button>
        </details>
      ))}
      <dialog
        className="show7"
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault()
          close()
        }}
        onKeyDown={(e) => {
          if ((e.target as HTMLElement).tagName === 'AUDIO') return
          if (e.key === 'ArrowRight') move(at + 1)
          if (e.key === 'ArrowLeft') move(at - 1)
          if (e.key === 'Escape') close()
        }}
      >
        <div>
          <strong>{title}</strong>
          <time>
            {Math.floor(time / 60)}:{String(time % 60).padStart(2, '0')}
          </time>
          {
            <button
              title="Toàn màn hình"
              onClick={() => {
                if (!document.fullscreenEnabled) {
                  warn('Dùng F11 để mở toàn màn hình.')
                  return
                }
                if (document.fullscreenElement) void document.exitFullscreen()
                else
                  void dialog.current
                    ?.requestFullscreen()
                    .catch(() => warn('Dùng F11 để mở toàn màn hình.'))
              }}
            >
              <Maximize />
            </button>
          }
          <button onClick={close} aria-label="Đóng">
            <X />
          </button>
        </div>
        <article key={at}>
          <small>
            PHẦN {at + 1} / {slides.length} · {s.minutes} PHÚT
          </small>
          <h2>{s.heading}</h2>
          <p>{s.body}</p>
          {s.reference && <footer>Nguồn · {s.reference}</footer>}
          {start > 0 && audio && s.cue != null && (
            <audio
              controls
              src={audio}
              preload="metadata"
              onError={() => warn('Không mở được bản thu. Kiểm tra tệp và định dạng âm thanh.')}
              onLoadedMetadata={(e) => {
                const a = e.currentTarget
                if (s.cue! < a.duration) a.currentTime = s.cue!
                else warn('Mốc nghe vượt thời lượng. Bản thu bắt đầu từ đầu.')
              }}
            />
          )}
          {warning && <footer>{warning}</footer>}
        </article>
        <div>
          <button onClick={() => move(at - 1)} disabled={!at}>
            <ChevronLeft /> Trước
          </button>
          <progress max={slides.length} value={at + 1} />
          {last ? (
            exam ? (
              <a href={'/kiem-tra?de=' + exam}>Làm bài kiểm tra →</a>
            ) : (
              <button onClick={close}>Hoàn thành</button>
            )
          ) : (
            <button onClick={() => move(at + 1)}>
              Tiếp <ChevronRight />
            </button>
          )}
        </div>
      </dialog>
    </>
  )
}
