'use client'
import { useState } from 'react'
export default function Print({ text }: { text: string }) {
  const [status, set] = useState('')
  return (
    <>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text)
            set('Đã sao chép')
          } catch {
            set('Chọn văn bản rồi nhấn Ctrl+C')
          }
        }}
      >
        Sao chép điểm tin
      </button>
      <button type="button" onClick={() => window.print()}>
        In điểm tin
      </button>
      {status && <span role="status">{status}</span>}
      {status.startsWith('Chọn') && (
        <textarea
          aria-label="Điểm tin"
          style={{ width: '100%' }}
          readOnly
          onFocus={(e) => e.target.select()}
          value={text}
        />
      )}
    </>
  )
}
