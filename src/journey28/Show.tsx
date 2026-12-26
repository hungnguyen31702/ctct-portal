'use client'
import { useEffect, useState, useRef } from 'react'
import { Play, Pause, ChevronLeft, ChevronRight, X, MonitorPlay } from 'lucide-react'
type Moment = { title: string; date: string; src: string; video: boolean }
export default function Show({ slides }: { slides: Moment[] }) {
  const dialog = useRef<HTMLDialogElement>(null),
    video = useRef<HTMLVideoElement>(null)
  const [index, set] = useState(-1),
    [auto, play] = useState(false)
  const slide = slides[index]
  function next() {
    if (index + 1 < slides.length) set(index + 1)
    else play(false)
  }
  useEffect(() => {
    if (!slide) return
    const v = video.current
    if (v) {
      if (auto) void v.play().catch(() => play(false))
      else v.pause()
      return
    }
    if (auto) {
      const t = setTimeout(() => {
        if (index + 1 < slides.length) set(index + 1)
        else play(false)
      }, 6500)
      return () => clearTimeout(t)
    }
  }, [index, auto, slides, slide])
  return (
    <>
      <button
        type="button"
        onClick={() => {
          set(0)
          play(true)
          dialog.current?.showModal()
          dialog.current?.requestFullscreen?.().catch(() => {})
        }}
      >
        <MonitorPlay size={18} /> Trình chiếu
      </button>
      <dialog
        ref={dialog}
        className="show28"
        onClose={() => {
          play(false)
          set(-1)
          if (document.fullscreenElement === dialog.current) void document.exitFullscreen()
        }}
        onKeyDown={(e) => {
          if (e.target instanceof HTMLVideoElement) return
          if (e.key === 'ArrowRight') next()
          if (e.key === 'ArrowLeft' && index > 0) set(index - 1)
        }}
      >
        {slide && (
          <>
            <div>
              <span>
                {slide.date}　 /　 {index + 1} trên {slides.length}
              </span>
              <button type="button" onClick={() => dialog.current?.close()}>
                <X /> Đóng
              </button>
            </div>
            {slide.video ? (
              <video
                key={index}
                controls
                ref={video}
                src={slide.src}
                onEnded={() => {
                  if (auto) next()
                }}
                onError={() => play(false)}
              />
            ) : (
              <img src={slide.src} alt={slide.title} />
            )}
            <div>
              <h2>{slide.title}</h2>
              <button
                type="button"
                aria-label="Mốc trước"
                disabled={!index}
                onClick={() => set(index - 1)}
              >
                <ChevronLeft />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!auto && index === slides.length - 1) {
                    set(0)
                    if (video.current) video.current.currentTime = 0
                  }
                  play(!auto)
                }}
              >
                {auto ? <Pause /> : <Play />}
                {auto ? 'Dừng tự chạy' : index === slides.length - 1 ? 'Từ đầu' : 'Tự chạy'}
              </button>
              <button
                type="button"
                aria-label="Mốc tiếp"
                disabled={index === slides.length - 1}
                onClick={next}
              >
                <ChevronRight />
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
