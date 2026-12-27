'use client'
import { createContext, useContext, useRef, useState, useEffect, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Pause, Play, SkipForward, SkipBack, Volume2, VolumeX, Square } from 'lucide-react'
import './player.css'
export type Track = {
  id: string
  src: string
  title: string
  topics: string[]
  images?: string[]
  cue?: number
}
export const fmt = (t: number) =>
  [Math.floor(t / 60), Math.floor(t % 60)].map((n) => String(n).padStart(2, '0')).join(':')
const key = (t: Track) => '283:pos:' + t.id + ':' + t.src.split('?')[0]
export function saved(t: Track) {
  try {
    return Math.max(0, Number(localStorage.getItem(key(t))) || 0)
  } catch {
    return 0
  }
}
function save(t: Track, n: number) {
  try {
    localStorage.setItem(key(t), String(n))
  } catch {}
}
function useEngine() {
  const audio = useRef<HTMLAudioElement>(null),
    ctx = useRef<AudioContext | null>(null),
    meter = useRef<AnalyserNode | null>(null)
  const [track, set] = useState<Track>(),
    [playing, playState] = useState(false),
    [time, clock] = useState(0),
    [duration, length] = useState(0),
    [speed, rate] = useState(1),
    [volume, gain] = useState(0.85),
    [chain, queue] = useState(true),
    [stay, pin] = useState(true),
    [error, fail] = useState(''),
    [list, order] = useState<Track[]>([])
  const route = usePathname(),
    router = useRouter(),
    previous = useRef(route),
    pending = useRef<number | null>(null)
  const idx = list.findIndex((x) => x.id === track?.id)
  function start(t: Track, items: Track[], at = t.cue ?? saved(t)) {
    const a = audio.current!
    if (track && pending.current === null) save(track, a.ended ? 0 : a.currentTime)
    if (
      !ctx.current &&
      window.AudioContext &&
      new URL(t.src, location.href).origin === location.origin
    ) {
      try {
        const c = new AudioContext(),
          m = c.createAnalyser()
        m.fftSize = 512
        c.createMediaElementSource(a).connect(m)
        m.connect(c.destination)
        ctx.current = c
        meter.current = m
      } catch {}
    }
    void ctx.current?.resume().catch(() => {})
    fail('')
    order(items)
    set(t)
    pending.current = at
    length(0)
    clock(at)
    a.src = t.src
    a.volume = volume
    a.playbackRate = speed
    void a.play().catch((e) => {
      if (e.name !== 'AbortError') fail('Không phát được. Hãy bấm phát lại hoặc kiểm tra tệp.')
    })
  }
  function sync() {
    const a = audio.current!
    if (!Number.isFinite(a.duration) || !a.duration) return
    length(a.duration)
    a.playbackRate = speed
    if (pending.current !== null) {
      a.currentTime = pending.current < a.duration ? pending.current : 0
      pending.current = null
      clock(a.currentTime)
    }
  }
  function toggle() {
    const a = audio.current!
    if (!a.paused) {
      a.pause()
      return
    }
    fail('')
    void ctx.current?.resume().catch(() => {})
    void a.play().catch(() => fail('Không phát được bản thu.'))
  }
  function seek(n: number) {
    const a = audio.current!
    if (!duration) return
    a.currentTime = Math.max(0, Math.min(duration, n))
    clock(a.currentTime)
    if (track) save(track, a.currentTime)
  }
  function close() {
    const a = audio.current!
    a.pause()
    if (track && pending.current === null) save(track, a.currentTime)
    a.removeAttribute('src')
    a.load()
    set(undefined)
    clock(0)
    length(0)
    playState(false)
    fail('')
  }
  function tick() {
    const a = audio.current!
    if (pending.current !== null || !track || a.getAttribute('src') !== track.src) return
    clock(a.currentTime)
    save(track, a.ended ? 0 : a.currentTime)
  }
  function ended() {
    if (track) save(track, 0)
    if (chain && list[idx + 1]) start(list[idx + 1], list, list[idx + 1].cue ?? 0)
  }
  useEffect(() => {
    if (previous.current !== route && !stay) close()
    previous.current = route
  }, [route, stay])
  useEffect(() => {
    function other(e: Event) {
      if (e.target instanceof HTMLMediaElement && e.target !== audio.current) audio.current?.pause()
    }
    function go(e: MouseEvent) {
      if (
        !stay ||
        audio.current?.paused ||
        e.defaultPrevented ||
        e.button ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return
      const a = (e.target as Element).closest('a')
      if (
        a &&
        !a.target &&
        !a.hasAttribute('download') &&
        a.origin === location.origin &&
        /^\/(?:$|posts|diem-tin|tai-lieu|truyen-thanh|thao-truong-so|dan-van|kiem-tra|da-phuong-tien|tra-cuu|hoc-tap|search)(?:\/|$)/.test(
          a.pathname,
        )
      ) {
        e.preventDefault()
        router.push(a.pathname + a.search + a.hash)
      }
    }
    function submit(e: SubmitEvent) {
      const f = e.target
      if (
        !(f instanceof HTMLFormElement) ||
        f.method !== 'get' ||
        f.target ||
        e.defaultPrevented ||
        !stay ||
        audio.current?.paused
      )
        return
      const u = new URL(f.action)
      if (u.origin !== location.origin) return
      u.search = ''
      new FormData(f).forEach((v, k) => {
        if (typeof v === 'string') u.searchParams.append(k, v)
      })
      e.preventDefault()
      router.push(u.pathname + u.search)
    }
    document.addEventListener('play', other, true)
    document.addEventListener('click', go)
    document.addEventListener('submit', submit)
    return () => {
      document.removeEventListener('play', other, true)
      document.removeEventListener('click', go)
      document.removeEventListener('submit', submit)
    }
  }, [stay, router])
  return {
    track,
    audio,
    playing,
    time,
    duration,
    volume,
    speed,
    list,
    idx,
    stay,
    pin,
    chain,
    queue,
    error,
    meter,
    start,
    seek,
    close,
    toggle,
    ended,
    sync,
    tick,
    playState,
    fail,
    changeRate: (v: number) => {
      rate(v)
      audio.current!.playbackRate = v
    },
    changeVolume: (v: number) => {
      gain(v)
      audio.current!.volume = v
    },
  }
}
const C = createContext<ReturnType<typeof useEngine> | null>(null)
export function useRadio() {
  return useContext(C)!
}
export function Player({ children }: { children: ReactNode }) {
  const p = useEngine()
  return (
    <C.Provider value={p}>
      <audio
        ref={p.audio}
        preload="metadata"
        onPlay={() => p.playState(true)}
        onPause={() => p.playState(false)}
        onTimeUpdate={p.tick}
        onEnded={p.ended}
        onLoadedMetadata={p.sync}
        onDurationChange={p.sync}
        onError={() => {
          if (p.audio.current?.hasAttribute('src')) p.fail('Không đọc được tệp âm thanh.')
        }}
      />
      {children}
    </C.Provider>
  )
}
export function Wave({ active }: { active: boolean }) {
  const { meter, playing } = useRadio(),
    ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!,
      c = canvas.getContext('2d')!,
      data = new Uint8Array(256)
    let frame = 0
    function draw() {
      c.clearRect(0, 0, 600, 60)
      if (active && playing) meter.current?.getByteFrequencyData(data)
      for (let j = 0; j < 120; j++) {
        const h = 3 + (data[Math.abs(60 - j)] / 255) * 54
        c.fillStyle = '#f4cc83'
        c.fillRect(j * 5, 30 - h / 2, 3, h)
      }
      if (active && playing) frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [active, playing, meter])
  return <canvas ref={ref} width="600" height="60" aria-hidden="true" />
}
export function Controls({
  t,
  items,
  at,
  small = false,
}: {
  t: Track
  items: Track[]
  at: number
  small?: boolean
}) {
  const p = useRadio(),
    on = p.track?.id === t.id,
    i = items.findIndex((x) => x.id === t.id)
  const jump = (v: number) => (on ? p.seek(at + v) : p.start(t, items, Math.max(0, at + v)))
  return (
    <div className="keys33">
      <button
        aria-label="Bản trước"
        disabled={!items[i - 1]}
        onClick={() => p.start(items[i - 1], items, items[i - 1].cue ?? 0)}
      >
        <SkipBack />
      </button>
      <button onClick={() => jump(-10)}>−10s</button>
      <button
        className="switch33"
        aria-label={on && p.playing ? 'Tạm dừng' : 'Phát'}
        onClick={() => (on ? p.toggle() : p.start(t, items, at))}
      >
        {on && p.playing ? <Pause /> : <Play />}
      </button>
      <button onClick={() => jump(10)}>+10s</button>
      {!small && (
        <button
          aria-label="Dừng"
          onClick={() => {
            if (on) {
              p.audio.current?.pause()
              p.seek(0)
            }
            save(t, 0)
          }}
        >
          <Square />
        </button>
      )}
      <button
        aria-label="Bản tiếp"
        disabled={!items[i + 1]}
        onClick={() => p.start(items[i + 1], items, items[i + 1].cue ?? 0)}
      >
        <SkipForward />
      </button>
      <select aria-label="Tốc độ" value={p.speed} onChange={(e) => p.changeRate(+e.target.value)}>
        {[0.75, 1, 1.25, 1.5, 2].map((n) => (
          <option key={n} value={n}>
            {n}×
          </option>
        ))}
      </select>
      <button aria-label="Bật tắt tiếng" onClick={() => p.changeVolume(p.volume ? 0 : 0.85)}>
        {p.volume ? <Volume2 /> : <VolumeX />}
      </button>
      <input
        aria-label="Âm lượng"
        type="range"
        min="0"
        max="1"
        step="0.05"
        value={p.volume}
        onChange={(e) => p.changeVolume(+e.target.value)}
      />
      <label>
        <input type="checkbox" checked={p.chain} onChange={(e) => p.queue(e.target.checked)} /> Phát
        liên tiếp
      </label>
      <label>
        <input type="checkbox" checked={p.stay} onChange={(e) => p.pin(e.target.checked)} /> Nghe
        khi chuyển trang
      </label>
    </div>
  )
}
export function related<T extends Track>(t: T, all: T[], channel?: string) {
  const matches = channel
    ? all
    : all.filter(
        (x) =>
          x.id === t.id ||
          (t.topics.length ? t.topics.some((v) => x.topics.includes(v)) : !x.topics.length),
      )
  const at = matches.findIndex((x) => x.id === t.id)
  return at <= 0 ? matches : [...matches.slice(at), ...matches.slice(0, at)]
}
