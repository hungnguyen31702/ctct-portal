'use client'
import { chapters } from './chapters'
import { useMemo, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  Volume2,
  BookOpen,
  Play,
  Pause,
  Square,
  Radio,
  SkipBack,
  VolumeX,
  ArrowRight,
  Search,
  SkipForward,
  RotateCcw,
} from 'lucide-react'
import './station.css'
export type Episode = {
  id: string
  title: string
  src: string
  topics: string[]
  date: string
  href: string
  single?: boolean
  cue?: number
  stamp?: string
  segment?: string
  script: string
}
function fold(s: string) {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd').trim()
}
function date(s: string) {
  return s.split('-').reverse().join('/')
}
export function Station({
  episodes,
  compact = false,
  initial,
  channel,
}: {
  episodes: Episode[]
  compact?: boolean
  initial?: string
  channel?: string
}) {
  const [time, setTime] = useState(0),
    [length, setLength] = useState(0),
    [speed, setSpeed] = useState(1),
    [volume, setVolume] = useState(1)
  const fmt = (seconds: number) =>
    [Math.floor(seconds / 60), Math.floor(seconds % 60)]
      .map((v) => String(v).padStart(2, '0'))
      .join(':')
  const [reading, setReading] = useState(true)
  const audio = useRef<HTMLAudioElement>(null)
  const [q, Q] = useState(''),
    [topic, T] = useState(''),
    [from, F] = useState(''),
    [to, U] = useState('')
  const [id, choose] = useState(initial ?? episodes[0]?.id)
  const [playing, setPlaying] = useState(false),
    [chain, chainSet] = useState(false),
    [error, fail] = useState('')
  const active = episodes.find((e) => e.id === id)
  const firstSource = useRef(active?.src)
  const pending = useRef(active?.cue ?? 0)
  const [badCue, setBadCue] = useState(false)
  function position(el: HTMLAudioElement) {
    if (!Number.isFinite(el.duration) || el.duration <= 0) return
    setLength(el.duration)
    if (!pending.current) return
    if (pending.current >= el.duration) {
      setBadCue(true)
    } else {
      el.currentTime = pending.current
      setTime(pending.current)
    }
    pending.current = 0
  }
  // A cached MP3 can finish loading metadata before React has attached listeners.
  useEffect(() => {
    const el = audio.current
    if (!el) return
    const sync = () => position(el)
    sync()
    el.addEventListener('durationchange', sync)
    return () => el.removeEventListener('durationchange', sync)
  }, [id])
  const parts = useMemo(() => (active?.single ? chapters(active.script) : []), [active])
  const current = parts.filter((p) => p.seconds <= time).length - 1
  const list = useMemo(
    () =>
      episodes.filter(
        (e) =>
          (!topic || e.topics.includes(topic)) &&
          (!from || e.date >= from) &&
          (!to || e.date <= to) &&
          fold([e.title, e.script, ...e.topics].join(' ')).includes(fold(q)),
      ),
    [episodes, q, topic, from, to],
  )
  const i = list.findIndex((e) => e.id === id)
  const next = list[i + 1]
  function play(e: Episode, reset = false) {
    const a = audio.current
    if (!a) return
    fail('')
    if (e.id !== id || reset) {
      pending.current = e.cue ?? 0
      setBadCue(false)
      setTime(0)
      setLength(0)
      choose(e.id)
      a.src = e.src
      a.load()
      a.playbackRate = speed
    } else if (a.ended) {
      a.currentTime = (e.cue ?? 0) < a.duration ? (e.cue ?? 0) : 0
    } else if (!a.paused) {
      a.pause()
      return
    }
    a.play().catch((err) => {
      if (err.name !== 'AbortError')
        fail('Không phát được bản tin. Hãy thử lại hoặc kiểm tra tệp âm thanh.')
    })
  }
  const player = active && (
    <>
      <audio
        aria-label={active.title}
        preload={compact ? 'none' : 'metadata'}
        ref={audio}
        src={firstSource.current}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          const a = e.currentTarget
          position(a)
          a.playbackRate = speed
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => fail('Không thể mở tệp âm thanh. Hãy kiểm tra tệp và quyền truy cập.')}
        onEnded={() => {
          setPlaying(false)
          if (chain && next && i >= 0) play(next, true)
        }}
      />
      <button
        className="ds-play"
        aria-label={playing ? 'Tạm dừng' : 'Phát bản tin'}
        onClick={() => play(active)}
      >
        {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
      </button>
    </>
  )
  if (compact)
    return (
      <aside className="ct-wrap ds-mini" aria-label="Truyền thanh nội bộ">
        <Link href="/truyen-thanh">
          <Radio size={27} />
          Truyền thanh
        </Link>
        {player}
        <div>{error || active?.title || 'Chưa có chương trình được đăng'}</div>
        {active && (
          <span>
            {fmt(time)}
            {length > 0 ? ' / ' + fmt(length) : ''}
          </span>
        )}
        <Link href="/truyen-thanh">
          Chọn chuyên mục <ArrowRight size={16} />
        </Link>
      </aside>
    )
  return (
    <div className="ct-wrap air">
      {active ? (
        <section className="air-deck">
          <div className="ds-cover" aria-hidden="true" />
          <div className="ds-body">
            <div className="ds-info">
              <span data-play={playing}>
                <Radio size={18} />
                {playing ? 'Đang phát' : time > 0 ? 'Tạm dừng' : 'Bản tin'}
              </span>
              {date(active.date)}
              {active.script ? (
                <button
                  className="ds-read"
                  aria-expanded={reading}
                  aria-controls="ds-script"
                  onClick={() => setReading(!reading)}
                >
                  <BookOpen size={17} />
                  {reading ? 'Ẩn lời dẫn' : 'Hiện lời dẫn'}
                </button>
              ) : (
                <Link href={active.href}>Mở bài viết</Link>
              )}
            </div>
            <h2>{active.title}</h2>
            {active.segment && (
              <div className="jump283">
                {badCue
                  ? 'Mốc vượt thời lượng, đang dùng bản đầy đủ.'
                  : 'Từ ' + active.stamp + ' · ' + active.segment}{' '}
                <Link prefetch={false} href={'/truyen-thanh?so=' + active.id}>
                  Mở cả bản tin
                </Link>
              </div>
            )}
            <div className="ds-track">
              <div aria-hidden="true" className="ds-wave">
                {Array.from({ length: 146 }, (_, n) => (
                  <i
                    key={n}
                    style={{
                      height:
                        10 +
                        Math.round(
                          86 * Math.abs(Math.sin(2.73 * n) * Math.cos(n / 7) * Math.sin(n / 13)),
                        ) +
                        '%',
                      background: length && n / 146 < time / length ? '#ffcd70' : undefined,
                    }}
                  />
                ))}
              </div>
              <input
                aria-label="Tua bản tin"
                aria-valuetext={fmt(time)}
                type="range"
                min="0"
                step=".1"
                max={length || 1}
                disabled={!length}
                value={time}
                onChange={(e) => {
                  const t = Number(e.target.value)
                  if (audio.current) audio.current.currentTime = t
                  setTime(t)
                }}
              />
            </div>
            <div className="ds-times">
              <span>{fmt(time)}</span>
              <span>{fmt(length)}</span>
            </div>
            <div className="ds-tools">
              <button
                title="Tin trước"
                aria-label="Tin trước"
                disabled={i <= 0}
                onClick={() => play(list[i - 1], true)}
              >
                <SkipBack size={20} fill="currentColor" />
              </button>
              <button
                title="Lùi 10 giây"
                aria-label="Lùi 10 giây"
                onClick={() => {
                  const a = audio.current
                  if (a) a.currentTime = Math.max(0, a.currentTime - 10)
                }}
              >
                <RotateCcw size={19} />
                10s
              </button>
              {player}
              <button
                aria-label="Dừng"
                title="Dừng"
                onClick={() => {
                  const a = audio.current
                  if (a) {
                    a.pause()
                    const start = badCue ? 0 : (active.cue ?? 0)
                    a.currentTime = start
                    setTime(start)
                  }
                }}
              >
                <Square size={17} fill="currentColor" />
              </button>
              <button
                disabled={!next}
                aria-label="Tin tiếp"
                title="Tin tiếp"
                onClick={() => play(next, true)}
              >
                <SkipForward size={20} fill="currentColor" />
              </button>
              <button
                className="ds-speed"
                aria-label={'Tốc độ phát ' + speed + ' lần'}
                title="Đổi tốc độ"
                onClick={() => {
                  const v = speed === 2 ? 0.75 : speed + 0.25
                  setSpeed(v)
                  if (audio.current) audio.current.playbackRate = v
                }}
              >
                {speed}×
              </button>
              <label>
                <input
                  type="checkbox"
                  checked={chain}
                  onChange={(e) => chainSet(e.target.checked)}
                />
                Phát liên tiếp
              </label>
              <button
                aria-label={volume ? 'Tắt tiếng' : 'Bật tiếng'}
                onClick={() => {
                  const v = volume ? 0 : 1
                  setVolume(v)
                  if (audio.current) audio.current.volume = v
                }}
              >
                {volume ? <Volume2 size={20} /> : <VolumeX size={20} />}
              </button>
              <input
                type="range"
                aria-label="Âm lượng"
                value={volume}
                min={0}
                max={1}
                step={0.01}
                onChange={(e) => {
                  const v = Number(e.target.value)
                  setVolume(v)
                  if (audio.current) audio.current.volume = v
                }}
              />
            </div>
            {error && <p role="alert">{error}</p>}
          </div>
        </section>
      ) : (
        <p>Chưa có bản tin có âm thanh được xuất bản.</p>
      )}
      {active?.script && (
        <section id="ds-script" hidden={!reading} aria-label="Nội dung phát thanh">
          <header>
            <h2>
              <BookOpen size={19} />
              Nội dung phát thanh
            </h2>
            <Link href={active.href} target="_blank" rel="noopener noreferrer">
              Mở bài gốc ↗
            </Link>
          </header>
          {parts.length > 0 ? (
            <article className="chap283" key={active.id}>
              <nav aria-label="Nghe theo mục">
                {parts.map((part, j) => (
                  <button
                    type="button"
                    key={part.seconds}
                    disabled={!length || part.seconds >= length}
                    aria-current={current === j ? 'true' : undefined}
                    onClick={() => {
                      const a = audio.current
                      if (!a || !length || part.seconds >= length) return
                      a.currentTime = part.seconds
                      setTime(part.seconds)
                      if (a.paused) play(active)
                    }}
                  >
                    <span>{part.stamp}</span>
                    {part.title}
                  </button>
                ))}
              </nav>
              <section>
                <small>
                  {current < 0 ? 'MỞ ĐẦU' : 'MỤC ' + (current + 1) + ' / ' + parts.length}
                </small>
                <h3>{parts[current]?.title || active.title}</h3>
                <p key={current}>{parts[current]?.body}</p>
                <details>
                  <summary>Đọc toàn văn bản tin</summary>
                  <p>{active.script}</p>
                </details>
              </section>
            </article>
          ) : (
            <div tabIndex={0} key={active.href}>
              {active.script}
            </div>
          )}
        </section>
      )}
      <div className="air-heading">
        <h2>Danh sách chương trình</h2>
        <span>{list.length} bản thu</span>
      </div>
      <div className="air-filters">
        <label>
          Từ khóa
          <div>
            <Search size={18} />
            <input
              type="search"
              placeholder="Tìm tên, chủ đề, lời dẫn…"
              value={q}
              onChange={(e) => Q(e.target.value)}
            />
          </div>
        </label>
        <label>
          Chủ đề
          <select value={topic} onChange={(e) => T(e.target.value)}>
            <option value="">Tất cả chủ đề</option>
            {Array.from(new Set(episodes.flatMap((e) => e.topics))).map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Từ ngày
          <input type="date" value={from} onChange={(e) => F(e.target.value)} />
        </label>
        <label>
          Đến ngày
          <input type="date" value={to} onChange={(e) => U(e.target.value)} />
        </label>
        <button
          onClick={() => {
            Q('')
            T('')
            F('')
            U('')
          }}
        >
          Xóa bộ lọc
        </button>
      </div>
      {list.map((e) => (
        <div key={e.id} className="air-row" data-selected={e.id === id}>
          <button
            aria-label={(e.id === id && playing ? 'Tạm dừng ' : 'Nghe ') + e.title}
            onClick={() => play(e)}
          >
            {e.id === id && playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <div>
            <small>{e.topics.join(' • ') || 'Truyền thanh nội bộ'}</small>
            <h3>
              <button onClick={() => play(e)}>{e.title}</button>
            </h3>
            {e.segment && (
              <button className="mark283" onClick={() => play(e, true)}>
                Nghe từ {e.stamp} · {e.segment}
              </button>
            )}
          </div>
          <time>{date(e.date)}</time>
          <Link
            prefetch={false}
            href={'/truyen-thanh?' + (channel ? 'muc=' + channel + '&' : '') + 'so=' + e.id}
            title="Mở liên kết riêng đến bản thu"
          >
            Mở số này
          </Link>
          <Link href={e.href} target="_blank" rel="noopener noreferrer">
            Đọc bài ↗
          </Link>
        </div>
      ))}
      {!list.length && !!active && (
        <p>
          {to && from > to
            ? 'Ngày kết thúc phải từ ngày bắt đầu trở đi.'
            : 'Không có bản tin phù hợp.'}
        </p>
      )}
    </div>
  )
}
