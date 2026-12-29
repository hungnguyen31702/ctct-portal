'use client'
import { useEffect, useRef, useState } from 'react'
import cover from './cover.png'
import './curtain.css'

export function Curtain({ close }: { close: () => void }) {
  const [ready, start] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const header = document.querySelector('.mast32')
    const place = () =>
      panel.current?.style.setProperty(
        '--top40',
        Math.max(0, header?.getBoundingClientRect().bottom || 0) + 'px',
      )
    place()
    const obs = new ResizeObserver(place)
    if (header) obs.observe(header)
    window.addEventListener('scroll', place, { passive: true })
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', key)
    const timer = setTimeout(() => start(true), 1000)
    return () => {
      clearTimeout(timer)
      obs.disconnect()
      window.removeEventListener('scroll', place)
      window.removeEventListener('keydown', key)
    }
  }, [close])
  useEffect(() => {
    if (!ready) return
    const id = setTimeout(close, 1500)
    return () => clearTimeout(id)
  }, [ready, close])
  return (
    <div ref={panel} className="reveal40" data-ready={ready}>
      <div
        className="scene40"
        onAnimationEnd={(e) => {
          if (e.animationName === 'slide40') close()
        }}
      >
        <img
          src={cover.src}
          fetchPriority="high"
          alt="Minh họa chiến sĩ phòng không tại trận địa"
          onLoad={() => start(true)}
          onError={() => start(true)}
        />
        <div className="border40" />
        <span className="label40">Màn mở chương · 1 lần / phiên</span>
        <div className="title40">
          <b>★ LỮ ĐOÀN PHÒNG KHÔNG 283 · QUÂN KHU 4</b>
          <strong>Hành trình 283</strong>
          <p>Từ mạch nguồn lịch sử đến trận địa hôm nay</p>
          <em>— Biên niên truyền thống & di tích phòng không —</em>
        </div>
        <div className="count40">
          <i />
        </div>
        <small>Ảnh minh họa</small>
      </div>
      <button type="button" onClick={close}>
        Bỏ qua →
      </button>
    </div>
  )
}
