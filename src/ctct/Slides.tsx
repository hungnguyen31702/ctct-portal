'use client'
import { Children, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export function Slides({ children }: { children: ReactNode }) {
  const slides = Children.toArray(children)
  const [index, set] = useState(0)
  if (!slides.length) return null
  const current = index % slides.length
  return (
    <section className="ct-stage" aria-label="Tin nổi bật">
      <div className="ct-current-slide" aria-live="polite">
        {slides[current]}
      </div>
      {slides.length > 1 && (
        <div className="ct-controls">
          {slides.map((_, i) => (
            <button
              key={i}
              aria-label={'Xem mục ' + (i + 1)}
              aria-pressed={current === i}
              onClick={() => set(i)}
            />
          ))}
          <button aria-label="Mục trước" onClick={() => set(current + slides.length - 1)}>
            <ChevronLeft />
          </button>
          <button aria-label="Mục sau" onClick={() => set(current + 1)}>
            <ChevronRight />
          </button>
        </div>
      )}
    </section>
  )
}
