'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { HomeBar } from '@/home39/Bar'
import { Megaphone, X, Play, Pause, RotateCcw, RotateCw } from 'lucide-react'
import { Label } from './Label'
import { type Track, Controls, Wave, useRadio, fmt, related } from '@/radio33/Player'
export function Dock({ tracks }: { tracks: Track[] }) {
  const p = useRadio(),
    path = usePathname(),
    t = p.track
  if (path === '/truyen-thanh' || !tracks.length) return null
  if (
    [
      '/',
      '/home',
      '/trang-chu',
      '/hanh-trinh-283',
      '/da-phuong-tien',
      '/dan-van',
      '/tai-lieu',
      '/thao-truong-so',
      '/diem-tin',
      '/posts',
    ].includes(path) ||
    path.startsWith('/posts/')
  )
    return <HomeBar tracks={tracks} />
  if (path === '/hanh-trinh-283' || path === '/kiem-tra') {
    const song = t || tracks[0]
    return (
      <div className={'mini34 ' + (path === '/kiem-tra' ? 'light34' : '')}>
        {song.images?.[0] ? <img src={song.images[0]} alt="" /> : <Megaphone />}
        <Link href={'/truyen-thanh?so=' + song.id}>
          <small>
            {p.error || (t ? (p.playing ? 'ĐANG PHÁT' : 'TẠM DỪNG') : 'TRUYỀN THANH 283')}
          </small>
          <span>
            <Label text={song.title} />
          </span>
        </Link>
        {t && (
          <div className="bar34">
            <Wave active />
            <input
              aria-label="Tua bản tin"
              type="range"
              min="0"
              max={p.duration}
              value={Math.min(p.time, p.duration)}
              onChange={(e) => p.seek(+e.target.value)}
            />
            <small>
              {fmt(p.time)} / {fmt(p.duration)}
            </small>
          </div>
        )}
        {t && (
          <button aria-label="Lùi 10 giây" onClick={() => p.seek(p.time - 10)}>
            <RotateCcw />
            10
          </button>
        )}
        <button
          className="listen34"
          aria-label={p.playing ? 'Tạm dừng' : 'Phát'}
          onClick={() => (t ? p.toggle() : p.start(song, related(song, tracks)))}
        >
          {p.playing ? <Pause /> : <Play />}
        </button>
        {t && (
          <button aria-label="Tiến 10 giây" onClick={() => p.seek(p.time + 10)}>
            <RotateCw />
            10
          </button>
        )}
        <label>
          <input type="checkbox" checked={p.stay} onChange={(e) => p.pin(e.target.checked)} /> Nghe
          khi chuyển trang
        </label>
        {t && (
          <button aria-label="Đóng trình phát" onClick={p.close}>
            <X />
          </button>
        )}
      </div>
    )
  }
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
