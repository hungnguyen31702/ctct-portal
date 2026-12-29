'use client'
import { useLayoutEffect } from 'react'
import { RotateCcw, RotateCw, Pause, Play, Volume2, VolumeX, Mic } from 'lucide-react'
import { useRadio, fmt, Wave } from '@/radio33/Player'
const voice = {
  id: 'tradition43',
  src: '/voice43/truyen-thong.mp3',
  title: 'Trận địa Nguyễn Viết Xuân (Tiểu đoàn 3)',
  topics: ['Truyền thống'],
}
export function Scale45() {
  useLayoutEffect(() => {
    const size = () =>
      document.documentElement.style.setProperty(
        '--s43',
        String(
          innerWidth < 1050
            ? 1
            : Math.min(innerWidth / 1344, innerHeight / 756) < 0.78
              ? 0.78
              : Math.min(innerWidth / 1344, innerHeight / 756),
        ),
      )
    size()
    window.addEventListener('resize', size)
    return () => {
      window.removeEventListener('resize', size)
      document.documentElement.style.removeProperty('--s43')
    }
  }, [])
  return null
}
export function Radio45({ bar = false }: { bar?: boolean }) {
  const p = useRadio(),
    t = p.track || voice
  const listen = () =>
    p.track?.id === voice.id
      ? p.toggle()
      : p.start(voice, [voice, ...p.list.filter((a) => a.id !== voice.id)])
  if (!bar)
    return (
      <button className="talk43" onClick={listen}>
        <Mic size={11} />
        {p.track?.id === voice.id && p.playing ? 'Tạm dừng lời kể' : 'Nghe lời kể truyền thống'}
      </button>
    )
  return (
    <div className="sound43">
      <span>
        {p.error || (p.playing ? 'ĐANG PHÁT' : p.track ? 'TẠM DỪNG' : 'TRUYỀN THANH')} ·{' '}
        {t.id === voice.id ? 'Truyền thanh truyền thống' : 'Truyền thanh 283'}
        <strong>
          {t.id === voice.id ? 'Lời kể tổng hợp · ' : ''}
          {t.title}
        </strong>
      </span>
      <div>
        {p.playing ? (
          <Wave active />
        ) : (
          <svg viewBox="0 0 120 20">
            {Array.from({ length: 60 }, (_, n) => {
              const h = 2 + Math.round(Math.abs(Math.sin(n * 0.39) * Math.cos(n * 4)) * 16)
              return <rect key={n} x={n * 2} y={10 - h / 2} width="1" height={h} fill="#ce9454" />
            })}
          </svg>
        )}
        <input
          type="range"
          aria-label="Tua"
          min="0"
          max={p.duration || (p.track && p.track.id !== voice.id ? 0 : 21.94)}
          value={p.time}
          onChange={(e) => p.seek(+e.target.value)}
        />
      </div>
      {fmt(p.time)}
      <button aria-label="Lùi 10 giây" onClick={() => p.seek(p.time - 10)}>
        <RotateCcw />
      </button>
      <button
        aria-label={p.playing ? 'Tạm dừng' : 'Phát'}
        onClick={() => (p.track ? p.toggle() : listen())}
      >
        {p.playing ? <Pause /> : <Play />}
      </button>
      <button aria-label="Tiến 10 giây" onClick={() => p.seek(p.time + 10)}>
        <RotateCw />
      </button>
      {fmt(p.duration || (p.track && p.track.id !== voice.id ? 0 : 21.94))}
      <label>
        <input type="checkbox" checked={p.chain} onChange={(e) => p.queue(e.target.checked)} /> Phát
        liên tiếp
      </label>
      <label>
        <input type="checkbox" checked={p.stay} onChange={(e) => p.pin(e.target.checked)} /> Nghe
        khi chuyển trang
      </label>
      <button aria-label="Bật tắt tiếng" onClick={() => p.changeVolume(p.volume ? 0 : 0.85)}>
        {p.volume ? <Volume2 /> : <VolumeX />}
      </button>
    </div>
  )
}
