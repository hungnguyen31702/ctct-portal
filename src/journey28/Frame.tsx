'use client'
import { useEffect, useRef } from 'react'
export function Frame({ tab, id = '' }: { tab: 'map' | 'sim'; id?: string }) {
  const ref = useRef<HTMLIFrameElement>(null)
  useEffect(() => {
    const frame = ref.current!
    let observer: ResizeObserver | undefined
    function resize() {
      observer?.disconnect()
      const doc = frame.contentDocument,
        main = doc?.getElementById('app')
      if (!main || !doc) return
      observer = new ResizeObserver(() => {
        if (!doc.fullscreenElement) frame.style.height = Math.ceil(main.offsetHeight + 80) + 'px'
      })
      observer.observe(main)
    }
    function navigate(e: MouseEvent) {
      const a = (e.target as Element)?.closest?.('a')
      if (!a || a.target === '_blank' || e.ctrlKey || e.metaKey) return
      const href = a.getAttribute('href') || ''
      if (href.startsWith('/posts/')) {
        e.preventDefault()
        location.assign(href)
      } else if (href.startsWith('#sim/') || href === '#sim') {
        e.preventDefault()
        location.assign(
          '/thao-truong-so' + (href.slice(5) ? '?id=' + encodeURIComponent(href.slice(5)) : ''),
        )
      }
    }
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))
      }
    }
    function setup() {
      resize()
      frame.contentDocument?.addEventListener('keydown', key)
      frame.contentDocument?.addEventListener('click', navigate, true)
    }
    frame.addEventListener('load', setup)
    setup()
    return () => {
      observer?.disconnect()
      frame.contentDocument?.removeEventListener('keydown', key)
      frame.removeEventListener('load', setup)
      frame.contentDocument?.removeEventListener('click', navigate, true)
    }
  }, [tab, id])
  return (
    <div className="wrap7">
      <iframe
        key={tab + id}
        ref={ref}
        title={tab === 'sim' ? 'Thao trường số' : 'Dấu chân Bộ đội Cụ Hồ'}
        src={'/ct27/index.html?v=41#' + tab + (/^[\w-]+$/.test(id) ? '/' + id : '')}
        allowFullScreen
        style={{ width: '100%', height: '80vh', border: 0, display: 'block' }}
      />
    </div>
  )
}
