'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Megaphone, X } from 'lucide-react'
import { Label } from './Label'
import { type Track, Controls, Wave, useRadio, fmt, related } from '@/radio33/Player'
export function Dock({ tracks }: { tracks: Track[] }) {
  const p = useRadio(),
    path = usePathname(),
    t = p.track
  if (path === '/truyen-thanh' || !tracks.length) return null
  return t ? (
    <div className="dock32 listening32 dock33">
      <div className="wrap7">
        {t.images?.[0] && <img src={t.images[0]} alt="" />}
        <Link href={'/truyen-thanh?so=' + t.id}>
          <b>
            {p.error || (p.playing ? 'Đang phát' : 'Tạm dừng')} · {fmt(p.time)} / {fmt(p.duration)}
          </b>
          <span>
            <Label text={t.title} />
          </span>
        </Link>
        <div className="mini33">
          <Wave active />
          <input
            aria-label="Tua nhanh"
            type="range"
            min="0"
            max={p.duration}
            value={Math.min(p.time, p.duration)}
            onChange={(e) => p.seek(+e.target.value)}
          />
        </div>
        <Controls t={t} items={p.list} at={p.time} small />
        <button aria-label="Đóng trình phát" onClick={p.close}>
          <X />
        </button>
      </div>
    </div>
  ) : (
    <div className="dock32">
      <div className="wrap7">
        <Link href="/truyen-thanh">
          <Megaphone /> TRUYỀN THANH 283
        </Link>
        <div className="ticker32">
          <div>
            {tracks.slice(0, 5).map((t) => (
              <button key={t.id} onClick={() => p.start(t, related(t, tracks))}>
                ▶　
                <Label text={t.title} />
              </button>
            ))}
          </div>
        </div>
        <button onClick={() => p.start(tracks[0], related(tracks[0], tracks))}>▶ Nghe ngay</button>
      </div>
    </div>
  )
}
