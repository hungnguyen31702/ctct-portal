'use client'
import { useRef, useState } from 'react'
import { Maximize2, X } from 'lucide-react'
export function Zoom({ photos, title }: { photos: string[]; title: string }) {
  const ref = useRef<HTMLDialogElement>(null),
    [i, set] = useState(0)
  function go(n: number) {
    set((i + photos.length + n) % photos.length)
  }
  return (
    <>
      <button
        className="zoom32"
        aria-label={'Phóng to ' + title}
        title="Phóng to"
        onClick={() => ref.current?.showModal()}
      >
        <Maximize2 size={17} />
      </button>
      <dialog
        className="light32"
        ref={ref}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') go(-1)
          if (e.key === 'ArrowRight') go(1)
        }}
        onClose={() => set(0)}
      >
        <img loading="lazy" src={photos[i]} alt={title} />
        <div>
          {photos.length > 1 && <button onClick={() => go(-1)}>← Trước</button>}
          <span>
            {i + 1} / {photos.length}　{title}
          </span>
          {photos.length > 1 && <button onClick={() => go(1)}>Tiếp →</button>}
          <button aria-label="Đóng ảnh" onClick={() => ref.current?.close()}>
            <X />
          </button>
        </div>
      </dialog>
    </>
  )
}
