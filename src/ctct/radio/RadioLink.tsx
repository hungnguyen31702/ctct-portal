import Link from 'next/link'
import { Volume2 } from 'lucide-react'
import './badge.css'
export function RadioLink() {
  return (
    <Link className="ct-airlink" href="/truyen-thanh">
      <Volume2 size={22} />
      Truyền thanh
    </Link>
  )
}
export function InlineClip({ src, title }: { src: string; title: string }) {
  return (
    <div className="ct-clip">
      <RadioLink />
      <strong>{title || 'Nghe bản tin'}</strong>
      <audio controls preload="none" src={src} aria-label={title || 'Nghe bản tin'} />
    </div>
  )
}
