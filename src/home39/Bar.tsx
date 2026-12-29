'use client'
import { useRadio, fmt, type Track } from '@/radio33/Player'
import Link from 'next/link'
import { useRef, useEffect } from 'react'
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react'
export function HomeBar({ tracks }: { tracks: Track[] }) {
  const p = useRadio(),
    t = p.track || tracks[0],
    ref = useRef<HTMLCanvasElement>(null)
  const list = p.list.length ? p.list : tracks,
    idx = Math.max(
      0,
      list.findIndex((x) => x.id === t.id),
    )
  function move(by: number) {
    p.start(list[(idx + by + list.length) % list.length], list)
  }
  useEffect(() => {
    const ctx = ref.current!.getContext('2d')!,
      data = new Uint8Array(256)
    let frame = 0
    function paint() {
      if (p.playing) p.meter.current?.getByteFrequencyData(data)
      ctx.clearRect(0, 0, 800, 70)
      for (let i = 0; i < 80; i++) {
        const h =
          4 +
          (p.playing && p.meter.current
            ? data[Math.abs(i - 40)] * 0.23
            : 49 * Math.abs(Math.sin(i * 23) * Math.cos(i * 0.12)))
        ctx.fillStyle = i < (80 * p.time) / (p.duration || 1) ? '#f6c369' : '#dc9c6399'
        ctx.fillRect(i * 10, 35 - h / 2, 5, h)
      }
      if (p.playing) frame = requestAnimationFrame(paint)
    }
    if (p.playing || !p.track || !p.time) paint()
    return () => cancelAnimationFrame(frame)
  }, [p.playing, p.track, p.meter, p.duration, p.time])
  return (
    <div className="bar39">
      <div className="wrap7">
        <Link href={'/truyen-thanh?so=' + t.id}>
          <small>
            {p.error || (p.playing ? 'ĐANG PHÁT' : p.track ? 'TẠM DỪNG' : 'TRUYỀN THANH 283')}
          </small>
          <b>{t.title}</b>
          <span>{t.topics[0] || 'Truyền thanh nội bộ'}</span>
        </Link>
        <div className="wave39">
          <canvas ref={ref} width="800" height="70" />
          <label>
            {fmt(p.time)}
            <input
              aria-label="Tua bản tin"
              type="range"
              disabled={!p.duration}
              max={p.duration || 1}
              value={Math.min(p.time, p.duration)}
              onChange={(e) => p.seek(+e.target.value)}
            />
            {fmt(p.duration)}
          </label>
        </div>
        <div>
          <button aria-label="Bản trước" onClick={() => move(-1)}>
            <SkipBack />
          </button>
          <button
            className="play39"
            aria-label={p.playing ? 'Tạm dừng' : 'Phát'}
            onClick={() => (p.track ? p.toggle() : p.start(t, tracks))}
          >
            {p.playing ? <Pause /> : <Play />}
          </button>
          <button aria-label="Bản tiếp" onClick={() => move(1)}>
            <SkipForward />
          </button>
        </div>
        <section>
          <label>
            <input type="checkbox" checked={p.chain} onChange={(e) => p.queue(e.target.checked)} />{' '}
            Phát liên tiếp
          </label>
          <label>
            <input type="checkbox" checked={p.stay} onChange={(e) => p.pin(e.target.checked)} />{' '}
            Nghe nền khi chuyển trang
          </label>
        </section>
        <div>
          <button aria-label="Bật tắt tiếng" onClick={() => p.changeVolume(p.volume ? 0 : 0.85)}>
            {p.volume ? <Volume2 /> : <VolumeX />}
          </button>
          <input
            type="range"
            aria-label="Âm lượng"
            min="0"
            max="1"
            step=".05"
            value={p.volume}
            onChange={(e) => p.changeVolume(+e.target.value)}
          />
        </div>
      </div>
    </div>
  )
}
