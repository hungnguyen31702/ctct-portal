'use client'
import { Controls, Wave, fmt, saved, related, useRadio } from '@/radio33/Player'
import { Label } from '@/edition32/Label'
import { chapters } from './chapters'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Play, Pause, Search } from 'lucide-react'
import './station.css'
export type Episode = {
  id: string
  title: string
  src: string
  images?: string[]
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

  initial,
  channel,
}: {
  episodes: Episode[]

  initial?: string
  channel?: string
}) {
  const p = useRadio()
  const [id, choose] = useState(
    initial || episodes.find((x) => x.id === p.track?.id)?.id || episodes[0]?.id,
  )
  const [reading, read] = useState(true),
    [step, interval] = useState(300),
    [info, metadata] = useState<{ id: string; length: number; at: number }>()
  const [q, Q] = useState(''),
    [topic, T] = useState(''),
    [from, F] = useState(''),
    [to, U] = useState('')
  const active = episodes.find((e) => e.id === id) || episodes[0]
  const on = p.track?.id === active?.id,
    playing = on && p.playing
  const lastTrack = useRef(p.track?.id)
  useEffect(() => {
    if (lastTrack.current !== p.track?.id && p.track && episodes.some((e) => e.id === p.track?.id))
      choose(p.track.id)
    lastTrack.current = p.track?.id
  }, [p.track, episodes])
  useEffect(() => {
    if (!active || on) return
    const probe = new Audio()
    probe.preload = 'metadata'
    probe.onloadedmetadata = () =>
      metadata({ id: active.id, length: probe.duration, at: active.cue ?? saved(active) })
    probe.src = active.src
    return () => {
      probe.onloadedmetadata = null
      probe.removeAttribute('src')
      probe.load()
    }
  }, [active, on])
  const list = episodes.filter(
    (e) =>
      (!topic || e.topics.includes(topic)) &&
      (!from || e.date >= from) &&
      (!to || e.date <= to) &&
      fold([e.title, e.script, ...e.topics].join(' ')).includes(fold(q)),
  )
  if (!active) return null
  const length = on ? p.duration : info?.id === id && Number.isFinite(info.length) ? info.length : 0
  const pos = info?.id === id ? info.at : 0
  const time = on ? p.time : pos < length ? pos : 0
  const entries = active.single ? chapters(active.script) : []
  const valid = entries.filter((x) => !length || x.seconds < length)
  const parts = valid.length
    ? [...valid]
    : Array.from({ length: Math.max(1, Math.min(3000, Math.ceil(length / step))) }, (_, i) => ({
        seconds: i * step,
        stamp: fmt(i * step),
        title: 'Phần ' + (i + 1),
        body: '',
      }))
  if (parts[0].seconds > 0) parts.unshift({ seconds: 0, stamp: '00:00', title: 'Mở đầu', body: '' })
  const current = Math.max(0, parts.filter((x) => x.seconds <= time).length - 1)
  const pic = active.images?.[current] || active.images?.[0]
  function playlist(e: Episode) {
    return related(e, list.some((x) => x.id === e.id) ? list : episodes, channel || topic)
  }
  function play(e: Episode, reset = false) {
    if (e.id === p.track?.id && !reset) p.toggle()
    else {
      choose(e.id)
      p.start(e, playlist(e), reset ? (e.cue ?? 0) : undefined)
    }
  }
  function jump(n: number) {
    if (on) {
      p.seek(n)
      if (!playing) p.toggle()
    } else p.start(active, playlist(active), n)
  }
  return (
    <div className="ct-wrap air r33">
      {p.track && !on && (
        <div className="status33">
          <Link href={'/truyen-thanh?so=' + p.track.id}>Về bản đang nghe · {p.track.title}</Link>
          <button onClick={p.close}>Đóng bản đang nghe</button>
        </div>
      )}
      <div className="studio33">
        <div>
          <section className="air-deck">
            <div className="ds-cover">{pic && <img src={pic} alt={parts[current].title} />}</div>
            <div className="ds-body">
              <div className="status33">
                <b>{playing ? '● ĐANG PHÁT' : time ? 'TẠM DỪNG' : 'BẢN TIN'}</b>
                {date(active.date)}
                <Link href={active.href}>Bài gốc ↗</Link>
              </div>
              <h2>
                <Label text={active.title} />
              </h2>
              <div className="marks33">
                {parts.map((x, j) => (
                  <button
                    key={x.seconds}
                    aria-pressed={current === j}
                    onClick={() => jump(x.seconds)}
                  >
                    {x.stamp}
                  </button>
                ))}
              </div>
              <Wave active={on} />
              <input
                className="seek33"
                type="range"
                aria-label="Tua bản tin"
                min={0}
                max={length}
                disabled={!length}
                step={0.1}
                value={Math.min(time, length)}
                onChange={(e) => (on ? p.seek(+e.target.value) : jump(+e.target.value))}
              />
              <div className="status33">
                <span>{fmt(time)}</span>
                <span>{fmt(length)}</span>
              </div>
              <Controls t={active} at={time} items={on ? p.list : playlist(active)} />
              {on && p.error && <p role="alert">{p.error}</p>}
            </div>
          </section>
          {active.script && (
            <section className="script33">
              <button onClick={() => read(!reading)} aria-expanded={reading}>
                Nội dung phát thanh & lời dẫn　{reading ? '−' : '+'}
              </button>
              {reading &&
                (valid.length ? (
                  parts.map((x, j) => (
                    <div key={x.seconds} data-now={j === current}>
                      <button onClick={() => jump(x.seconds)}>{x.stamp}</button>
                      <p>{x.body || x.title}</p>
                    </div>
                  ))
                ) : (
                  <p>{active.script}</p>
                ))}
              {entries.length > valid.length && <p>Một số mốc vượt thời lượng bản thu.</p>}
            </section>
          )}
        </div>
        <aside>
          <h3>Mục lục phân đoạn</h3>
          {!valid.length ? (
            <label>
              Chia theo thời lượng{' '}
              <select value={step} onChange={(e) => interval(+e.target.value)}>
                {[10, 30, 60, 180, 300, 600].map((n) => (
                  <option key={n} value={n}>
                    {n < 60 ? n + ' giây' : n / 60 + ' phút'}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <small>Chọn mốc để nghe từ đoạn này</small>
          )}
          <div>
            {parts.map((x, j) => (
              <button key={x.seconds} aria-current={j === current} onClick={() => jump(x.seconds)}>
                {active.images?.[j] && <img src={active.images[j]} alt="" />}
                <b>▶ {x.stamp}</b>
                <span>{x.title}</span>
                <small>
                  {current === j && playing
                    ? 'Đang phát'
                    : length
                      ? fmt((parts[j + 1]?.seconds ?? length) - x.seconds)
                      : '…'}
                </small>
              </button>
            ))}
          </div>
          {on && p.chain && p.list[p.idx + 1] && <p>Tiếp theo · {p.list[p.idx + 1].title}</p>}
        </aside>
      </div>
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
          {e.images?.[0] && <img src={e.images[0]} alt="" loading="lazy" />}
          <button
            aria-label={(e.id === id && playing ? 'Tạm dừng ' : 'Nghe ') + e.title}
            onClick={() => play(e)}
          >
            {e.id === id && playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <div>
            <small>{e.topics.join(' • ') || 'Truyền thanh nội bộ'}</small>
            <h3>
              <button onClick={() => play(e)}>
                <Label text={e.title} />
              </button>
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
