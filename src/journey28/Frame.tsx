'use client'
import '@/civic44/frame.css'
import { useLayoutEffect, useEffect, useRef } from 'react'
export function Frame({ tab, id = '' }: { tab: 'map' | 'sim'; id?: string }) {
  const ref = useRef<HTMLIFrameElement>(null)
  useLayoutEffect(() => {
    if (tab !== 'map') return
    const size = () => {
      const r = Math.min(1.35, window.innerWidth * .94 / 1000)
      document.documentElement.style.setProperty('--ratio44', String(r))
      const frame = ref.current
      if (frame)
        frame.parentElement!.style.height =
          window.innerWidth >= 1050 ? Math.ceil(frame.offsetHeight * r * 0.625) + 'px' : ''
    }
    size()
    window.addEventListener('resize', size)
    return () => {
      window.removeEventListener('resize', size)
      document.documentElement.style.removeProperty('--ratio44')
    }
  }, [tab])
  useEffect(() => {
    const outer = new ResizeObserver(() => {
      if (tab === 'map' && window.innerWidth >= 1050) {
        const el = ref.current!
        el.parentElement!.style.height = Math.ceil(el.getBoundingClientRect().height) + 'px'
      }
    })
    outer.observe(ref.current!)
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
      outer.disconnect()
      observer?.disconnect()
      frame.contentDocument?.removeEventListener('keydown', key)
      frame.removeEventListener('load', setup)
      frame.contentDocument?.removeEventListener('click', navigate, true)
    }
  }, [tab, id])
  return (
    <div className={tab === 'map' ? 'wrap7 civic44' : 'wrap7'}>
      <iframe
        key={tab + id}
        ref={ref}
        title={tab === 'sim' ? 'Thao trường số' : 'Dấu chân Bộ đội Cụ Hồ'}
        src={'/ct27/index.html?v=44#' + tab + (/^[\w-]+$/.test(id) ? '/' + id : '')}
        allowFullScreen
        style={{ width: '100%', height: '80vh', border: 0, display: 'block' }}
      />
    </div>
  )
}
