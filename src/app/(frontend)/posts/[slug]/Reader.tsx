'use client'
import { useState, useEffect, type ReactNode } from 'react'
import { BookOpen, Link2, Printer, Minimize2 } from 'lucide-react'
import './reader.css'
export function Reader({ children, preview }: { children: ReactNode; preview: boolean }) {
  const [size, setSize] = useState(19)
  const [focus, setFocus] = useState(false)
  const [notice, setNotice] = useState('')
  const [manual, setManual] = useState('')
  useEffect(() => {
    if (!focus) return
    function exit(e: KeyboardEvent) {
      if (e.key === 'Escape') setFocus(false)
    }
    window.addEventListener('keydown', exit)
    return () => window.removeEventListener('keydown', exit)
  }, [focus])
  async function copy() {
    const url = location.origin + location.pathname
    try {
      await navigator.clipboard.writeText(url)
      setNotice('Đã sao chép liên kết')
      setManual('')
    } catch {
      setManual(url)
      setNotice('Chọn đường dẫn rồi nhấn Ctrl + C')
    }
  }
  return (
    <div
      className="read283"
      data-focus={focus}
      style={{ '--read-size': size + 'px' } as React.CSSProperties}
    >
      <div className="readbar283">
        <div role="group" aria-label="Công cụ đọc">
          <button aria-label="Giảm cỡ chữ" disabled={size <= 15} onClick={() => setSize(size - 2)}>
            A−
          </button>
          <button title="Cỡ chữ mặc định" onClick={() => setSize(19)}>
            {size}px
          </button>
          <button aria-label="Tăng cỡ chữ" disabled={size >= 29} onClick={() => setSize(size + 2)}>
            A+
          </button>
          <button aria-pressed={focus} onClick={() => setFocus(!focus)}>
            {focus ? <Minimize2 /> : <BookOpen />}
            {focus ? 'Thoát chế độ đọc' : 'Chế độ đọc'}
          </button>
          <span />
          {!preview && (
            <button onClick={copy}>
              <Link2 />
              Sao chép liên kết
            </button>
          )}
          <button onClick={() => window.print()}>
            <Printer />
            In bài
          </button>
        </div>
        <div role="status">{notice}</div>
        {manual && (
          <input
            aria-label="Đường dẫn bài viết"
            readOnly
            value={manual}
            onFocus={(e) => e.target.select()}
            onClick={(e) => e.currentTarget.select()}
          />
        )}
      </div>
      {children}
    </div>
  )
}
