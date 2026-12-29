'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  Eye,
  Film,
  Images,
  Maximize2,
  Search,
  MapPin,
  Medal,
  ScrollText,
  FolderOpen,
  Pause,
  Play,
  X,
  ChevronLeft,
  ChevronRight,
  Grid2X2,
  Clock,
} from 'lucide-react'
import { portalLabel } from '@/ctct/portalLabel'
import type { Moment } from './data'
import road from './2020.jpg'
import hall from './2021.jpg'
import team from './2025-07.jpg'
import school from './2025-08.jpg'
import sport from './2026-04.jpg'
const stock = [sport, hall, team, school, road]
import art from '@/pages45/strip.png'
import cover from '@/open40/cover.png'
const base = '/hanh-trinh-283?tab='
const chapters = [
  [
    'I',
    '1957 – 1964',
    'Thành lập Quân khu 4 & xây dựng nền móng lực lượng',
    'Những năm đầu xây dựng lực lượng, cán bộ, chiến sĩ trên địa bàn Quân khu 4 vừa huấn luyện, vừa chuẩn bị bảo vệ bầu trời miền Trung. Ngày 18/11/1964, tại Cha Lo, Quảng Bình, lời hô của Nguyễn Viết Xuân trở thành biểu tượng của ý chí chiến đấu của bộ đội phòng không.',
  ],
  [
    'II',
    '1965 – 1975',
    'Kháng chiến chống Mỹ & Hào khí Tiểu đoàn 3',
    'Hành trình xây dựng, chiến đấu và trưởng thành của Lữ đoàn Phòng không 283 gắn liền với địa bàn Quân khu 4. Câu chuyện về Tiểu đoàn 3 và lời hô “Nhằm thẳng quân thù mà bắn!” của Anh hùng liệt sĩ Nguyễn Viết Xuân vẫn được kể lại trong những buổi sinh hoạt truyền thống của đơn vị.',
  ],
  [
    'III',
    '1976 – 2015',
    'Huấn luyện dã ngoại & sẵn sàng chiến đấu',
    'Đất nước thống nhất, nhiệm vụ huấn luyện và sẵn sàng chiến đấu tiếp tục đặt ra những yêu cầu mới. Từ thao trường đến những đợt hành quân dã ngoại, các thế hệ cán bộ, chiến sĩ cùng rèn luyện bản lĩnh và giữ gìn tình đoàn kết quân dân.',
  ],
  [
    'IV',
    '2016 – nay',
    'Chính quy, tinh nhuệ & số hóa toàn diện',
    'Những ngày hội đọc sách, hội thi, hoạt động văn hóa, thể thao và công tác dân vận ghi lại nhịp sống của Lữ đoàn hôm nay. Kho tư liệu số kết nối những hình ảnh ấy với các câu chuyện truyền thống của đơn vị.',
  ],
]
const real = (src: string) =>
  !/(?:ctart\d|\.svg|url283-(?:03c4fbc5|21ab2ca9|2e872f39|833fae5f|a6bfb7cf|ad016288|ce518962))/i.test(
    src,
  )
const date = (m: Moment) => m.date.slice(0, 10).split('-').reverse().join('/')
const isHistory = (m: Moment) =>
  m.date.slice(0, 4) < '2016' ||
  /lich su|truyen thong|nguyen viet xuan|di tich/.test(portalLabel([m.title, ...m.tags].join(' ')))
type Slide = { src: string; title: string; note: string; link: string; video?: boolean }
function Light({
  slides,
  start,
  auto,
  close,
}: {
  slides: Slide[]
  start: number
  auto: boolean
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null),
    [at, move] = useState(start),
    [run, play] = useState(auto),
    [big, enlarge] = useState(false)
  const item = slides[at]
  function go(n: number) {
    move((k) => (k + n + slides.length) % slides.length)
    enlarge(false)
  }
  useEffect(() => {
    const el = ref.current!
    const y = window.scrollY
    el.showModal()
    return () => {
      el.close()
      window.scrollTo(0, y)
    }
  }, [])
  useEffect(() => {
    if (!run || item.video) return
    const h = setTimeout(() => go(1), 5000)
    return () => clearTimeout(h)
  }, [at, run, item])
  return (
    <dialog
      ref={ref}
      className="light48"
      aria-label="Trình chiếu tư liệu"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLVideoElement) return
        if (e.key === 'ArrowLeft') go(-1)
        if (e.key === 'ArrowRight') go(1)
        if (e.key === ' ' && e.target === ref.current) {
          e.preventDefault()
          play(!run)
        }
      }}
    >
      <header>
        <b>
          ★　KHO TƯ LIỆU　 /　{at + 1} trên {slides.length}
        </b>
        <div>
          {slides.length > 1 && (
            <button onClick={() => play(!run)}>
              {run ? <Pause /> : <Play />}
              {run ? 'Tạm dừng' : 'Trình chiếu'}
            </button>
          )}
          <button
            title="Toàn màn hình"
            onClick={() =>
              document.fullscreenElement
                ? document.exitFullscreen()
                : ref.current
                    ?.querySelector('section')
                    ?.requestFullscreen?.()
                    .catch(() => {})
            }
          >
            <Maximize2 />
          </button>
          <button aria-label="Đóng" onClick={close}>
            <X />
          </button>
        </div>
      </header>
      <section>
        {slides.length > 1 && (
          <button aria-label="Trước" onClick={() => go(-1)}>
            <ChevronLeft />
          </button>
        )}
        <div key={at} className={big ? 'large48' : ''}>
          {item.video ? (
            <video
              controls
              autoPlay={run}
              src={item.src}
              onEnded={() => run && go(1)}
              onError={() => play(false)}
            />
          ) : (
            <img
              src={item.src}
              alt={item.title}
              onClick={() => {
                enlarge(!big)
                play(false)
              }}
            />
          )}
        </div>
        {slides.length > 1 && (
          <button aria-label="Sau" onClick={() => go(1)}>
            <ChevronRight />
          </button>
        )}
      </section>
      <footer>
        <div>
          <b>{item.title}</b>
          <p>{item.note}</p>
        </div>
        <a href={item.link}>Bài gốc ↗</a>
      </footer>
    </dialog>
  )
}
export function Tradition({ events }: { events: Moment[] }) {
  const [ch, set] = useState(1),
    [open, show] = useState(false)
  const [n, period, topic, body] = chapters[ch]
  const photos = events.flatMap((m) =>
    m.photos
      .filter((a) => real(a.src))
      .map((a) => ({ src: a.src, title: m.title, note: date(m), link: m.source })),
  )
  const current = photos.find((a) => /văn hóa|đọc sách/i.test(a.title)) ||
    photos[0] || {
      src: '/heritage38/unit.jpg',
      title: 'Ngày hội văn hóa Việt Nam',
      note: 'Hải Hoàng · Báo Quân khu 4',
      link: base + 'kho',
    }
  const slide =
    ch === 3 && current
      ? current
      : {
          src: ch === 1 ? cover.src : art.src,
          title: topic,
          note: 'Hình minh họa truyền thống · ' + period,
          link: base + 'dong-thoi-gian',
        }
  function change(i: number) {
    if (i === ch) return
    const before = Array.from(document.querySelectorAll('.story48 .fade48')).map((el) => {
      const copy = el.cloneNode(true) as HTMLElement
      copy.setAttribute('aria-hidden', 'true')
      const node = el as HTMLElement
      Object.assign(copy.style, {
        position: 'absolute',
        top: node.offsetTop + 'px',
        left: node.offsetLeft + 'px',
        width: node.offsetWidth + 'px',
        height: node.offsetHeight + 'px',
        pointerEvents: 'none',
        animation: 'none',
        zIndex: '1',
      })
      copy.classList.remove('fade48')
      return { copy, parent: el.parentElement! }
    })
    set(i)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      for (const { copy, parent } of before) {
        parent.append(copy)
        copy.animate([{ opacity: 1 }, { opacity: 0 }], 250).onfinish = () => copy.remove()
      }
  }
  const next = () => change((ch + 1) % 4)
  return (
    <div className="story48">
      <article className="frame48">
        <div key={ch} className="fade48">
          <small>★　HÀNH TRÌNH 283　 /　 CHƯƠNG {n}　·　TRỌNG TÂM</small>
          <hr />
          <em>♛　DI SẢN LỮ ĐOÀN</em>
          <h1>
            Truyền thống
            <br />
            vẻ vang
          </h1>
          <p>{body}</p>
        </div>
        <div className="actions48">
          <Link className="gold48" href={base + 'dong-thoi-gian'}>
            Khám phá Dòng thời gian →
          </Link>
          <Link href={base + 'kho'}>
            Mở kho tư liệu <FolderOpen />
          </Link>
        </div>
        <div className="short48">
          <Link href={base + 'ban-do'}>
            <MapPin /> Bản đồ QK4
          </Link>
          <Link href={base + 'tieu-doan-3'}>
            <Medal /> Hồ sơ Tiểu đoàn 3
          </Link>
          <Link href="/tai-lieu?q=truyền+thống">
            <ScrollText /> Tài liệu truyền thống
          </Link>
        </div>
      </article>
      <figure className="frame48">
        <button
          key={ch}
          onClick={() => show(true)}
          aria-label="Mở ảnh"
          className="picture48 fade48"
          style={{
            backgroundImage: 'url("' + slide.src + '")',
            backgroundSize: slide.src === art.src ? 'auto 300%' : 'cover',
            backgroundPosition: ch === 0 ? 'center top' : ch === 2 ? 'center bottom' : '32% center',
          }}
        />
        <figcaption>
          {ch === 1 ? 'Từ trận địa anh hùng đến nhịp sống văn hóa số hôm nay' : topic}
        </figcaption>
        {current && (
          <button className="inset48" onClick={() => show(true)}>
            <img src={ch === 3 ? cover.src : current.src} alt="Truyền thống và hiện tại" />
          </button>
        )}
        <div className="actions48">
          <button className="gold48" onClick={next}>
            Mốc sau · Chương {chapters[(ch + 1) % 4][0]} →
          </button>
          <button onClick={() => show(true)}>
            Xem tư liệu <Eye />
          </button>
        </div>
      </figure>
      <aside className="frame48">
        <small>BIÊN NIÊN 4 CHƯƠNG LỊCH SỬ</small>
        <hr />
        <div>
          {chapters.map(([r, y, t], i) => (
            <button key={r} aria-pressed={ch === i} onClick={() => change(i)}>
              <b>
                Chương {r} • {y}
              </b>
              {t}
            </button>
          ))}
        </div>
        <footer>
          <button onClick={() => change((ch + 3) % 4)}>‹</button> Chương {ch + 1} / 4{' '}
          <button onClick={next}>›</button>
        </footer>
      </aside>
      {open && (
        <Light
          slides={
            current
              ? [
                  slide,
                  ch === 3
                    ? {
                        src: cover.src,
                        title: 'Trận địa phòng không',
                        note: 'Hình minh họa',
                        link: base + 'tieu-doan-3',
                      }
                    : current,
                ]
              : [slide]
          }
          start={0}
          auto={false}
          close={() => show(false)}
        />
      )}
    </div>
  )
}
export function Gallery({ events, archive }: { events: Moment[]; archive: boolean }) {
  const p = useSearchParams()
  const get = (k: string) => p?.get(k) || ''
  const [q, query] = useState(get('q')),
    [kind, type] = useState(get('loai')),
    [tag, topic] = useState(get('chu-de')),
    [year, choose] = useState(get('nam')),
    [old, sort] = useState(get('thu') === 'cu'),
    [period, range] = useState(''),
    [page, setPage] = useState(Math.max(1, parseInt(get('trang')) || 1)),
    [grid, layout] = useState(!archive || get('kieu') === 'luoi'),
    [light, show] = useState<{ slides: Slide[]; start: number; auto: boolean } | null>(null)
  const kinds = [
    ['', 'Tất cả'],
    ['anh', 'Ảnh sự kiện'],
    ['history', 'Tư liệu lịch sử'],
    ['video', 'Video / Phim'],
  ]
  const years = [...new Set(events.map((e) => e.date.slice(0, 4)))],
    tags = [...new Set(events.flatMap((e) => e.tags))]
  const filtered = events.filter((m) => {
    const y = m.date.slice(0, 4),
      [lo, hi] = year.split('-')
    return (
      (!year || (hi ? y >= lo && y <= hi : y === lo)) &&
      (!period || (period === 'old' ? y < '2016' : y >= '2016')) &&
      (!tag || m.tags.includes(tag)) &&
      (kind === 'video'
        ? m.videos.length
        : kind === 'anh'
          ? m.photos.length
          : kind === 'history'
            ? isHistory(m)
            : true) &&
      portalLabel(
        [
          m.title,
          m.info,
          ...m.tags,
          ...[...m.photos, ...m.videos].map((a) => a.alt + ' ' + a.caption),
        ].join(' '),
      ).includes(portalLabel(q))
    )
  })
  if (old) filtered.reverse()
  const last = Math.max(1, Math.ceil(filtered.length / 6)),
    now = Math.min(last, page),
    visible = filtered.slice((now - 1) * 6, now * 6)
  function slides(m: Moment, mode = '') {
    const assets = [
      ...m.photos.map((a) => ({ ...a, video: false })),
      ...m.videos.map((a) => ({ ...a, video: true })),
    ]
    if (m.videos.length && !m.photos.some((a) => real(a.src)) && mode !== 'anh')
      assets.sort((a, b) => Number(b.video) - Number(a.video))
    return assets
      .filter((a) => (mode === 'video' ? a.video : mode === 'anh' ? !a.video : true))
      .map((a) => ({
        src: a.src,
        video: a.video,
        title: m.title,
        link: m.source,
        note: date(m) + ' · ' + (a.caption || a.alt || m.info),
      }))
  }
  function open(items: Moment[], auto = false, mode = kind) {
    const list = items.flatMap((m) => slides(m, mode))
    if (list.length) show({ slides: list, start: 0, auto })
  }
  useEffect(() => {
    const id = get('xem')
    if (!id) return
    const m = events.find(
      (x) => x.id.replace(/^(anh|video)-/, '') === id.replace(/^(anh|video)-/, ''),
    )
    if (m) open([m], false, id.startsWith('video-') ? 'video' : '')
  }, [p])
  function close() {
    show(null)
    if (get('xem')) {
      const u = new URL(location.href)
      u.searchParams.delete('xem')
      window.history.replaceState(null, '', u)
    }
  }
  function mode(g: boolean) {
    layout(g)
    setPage(1)
    if (archive) {
      const u = new URL(location.href)
      u.searchParams.set('kieu', g ? 'luoi' : 'dong')
      window.history.replaceState(null, '', u)
    }
  }
  const views = (
    <>
      <button aria-pressed={!grid} onClick={() => mode(false)}>
        <Clock /> Dòng thời gian
      </button>
      <button aria-pressed={grid} onClick={() => mode(true)}>
        <Grid2X2 /> {archive ? 'Lưới ảnh' : 'Lưới'}
      </button>
    </>
  )
  const current = events.filter((m) => m.date.slice(0, 4) >= '2016').length
  return (
    <div className={'library48 ' + (archive ? 'full48' : '')}>
      <small>
        HÀNH TRÌNH 283　/　KHO TƯ LIỆU{' '}
        {archive ? (grid ? ' / LƯỚI ẢNH' : ' / DÒNG THỜI GIAN') : 'ĐA PHƯƠNG TIỆN'}
      </small>
      <header>
        <h1>
          {archive
            ? 'Kho tư liệu — ' + (grid ? 'Lưới ảnh & Phim' : 'Dòng thời gian')
            : 'Kho tư liệu'}{' '}
          <em>{archive ? 'Tư liệu hình ảnh' : 'Lưu trữ số hóa'}</em>
        </h1>
        {archive ? views : <Link href="/da-phuong-tien">Dòng thời gian</Link>}
        <button
          className={archive ? '' : 'gold48'}
          disabled={!filtered.length}
          onClick={() => open(filtered, true)}
        >
          <Film /> Trình chiếu
        </button>
      </header>
      <form
        className="frame48"
        onSubmit={(e) => {
          e.preventDefault()
          setPage(1)
        }}
        onChange={() => setPage(1)}
      >
        <label>
          <Search />
          <input
            value={q}
            placeholder="Tìm sự kiện, chủ đề hoặc chú thích…"
            onChange={(e) => query(e.target.value)}
          />
        </label>
        {archive ? (
          <>
            <select aria-label="Loại" value={kind} onChange={(e) => type(e.target.value)}>
              {kinds.map(([k, t]) => (
                <option key={k} value={k}>
                  {k ? t : 'Ảnh và video'}
                </option>
              ))}
            </select>
            <select aria-label="Chủ đề" value={tag} onChange={(e) => topic(e.target.value)}>
              <option value="">Tất cả chủ đề</option>
              {tags.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <select
              aria-label="Thứ tự"
              value={old ? 'cu' : 'moi'}
              onChange={(e) => sort(e.target.value === 'cu')}
            >
              <option value="moi">Mới đến cũ</option>
              <option value="cu">Cũ đến mới</option>
            </select>
          </>
        ) : (
          kinds.map(([k, t]) => (
            <button
              type="button"
              key={k}
              aria-pressed={k === kind}
              onClick={() => {
                type(k)
                setPage(1)
              }}
            >
              {k ? t : '★ Tất cả (' + events.length + ')'}
            </button>
          ))
        )}
        <select aria-label="Năm" value={year} onChange={(e) => choose(e.target.value)}>
          <option value="">Mọi năm</option>
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
          {year.includes('-') && <option>{year}</option>}
        </select>
        {archive ? (
          <>
            <button className="red48">Lọc tư liệu</button>
            <div className="period48">
              {[
                ['', 'Tất cả', events.length],
                ['new', '2016 – nay', current],
                ['old', '1957 – 2015', events.length - current],
              ].map(([v, t, n]) => (
                <button
                  key={v}
                  type="button"
                  disabled={!n}
                  aria-pressed={v === period}
                  onClick={() => {
                    range(String(v))
                    setPage(1)
                  }}
                >
                  {t} ({n || 'Chờ số hóa tư liệu'})
                </button>
              ))}
              <span>{filtered.length} mốc tư liệu</span>
            </div>
          </>
        ) : (
          <div className="views48">{views}</div>
        )}
      </form>
      <div className={grid ? 'tiles48' : 'list48'}>
        {visible.map((m, k) => {
          const pics = m.photos.filter((a) => real(a.src)),
            movie = kind === 'video' || (!pics.length && m.videos.length > 0 && kind !== 'anh')
          return (
            <article key={m.id} className="frame48">
              <button className="photo48" onClick={() => open([m])}>
                {movie && m.videos.length ? (
                  <video src={m.videos[0].src + '#t=0.1'} preload="metadata" muted playsInline />
                ) : pics[0] ? (
                  <img src={pics[0].src} alt={pics[0].alt} />
                ) : (
                  <>
                    <img
                      src={stock[(k + (now - 1) * 6) % stock.length].src}
                      alt="Ảnh bìa minh họa"
                    />
                    <span className="placeholder48">Bìa minh họa</span>
                  </>
                )}
                <i>
                  {movie ? <Film /> : <Images />}{' '}
                  {movie ? m.videos.length + ' phim' : m.photos.length + ' ảnh'}
                </i>
                {archive && <Maximize2 />}
              </button>
              <div>
                <time>
                  {m.demo && <em>Mẫu</em>} {date(m)}　·　
                  {movie
                    ? 'Phim'
                    : isHistory(m)
                      ? 'Lịch sử'
                      : m.photos.length > 1
                        ? 'Album'
                        : 'Sự kiện'}
                </time>
                <h2>{m.title}</h2>
                {!grid && <p>{m.info}</p>}
                <footer>
                  <button onClick={() => open([m])}>
                    {archive ? (movie ? 'Mở phim' : 'Mở ảnh') : 'Xem nhanh'} <Eye />
                  </button>
                  <a href={m.source}>{archive ? 'Đọc bài gốc' : 'Bài gốc'} ↗</a>
                </footer>
              </div>
            </article>
          )
        })}
      </div>
      {!visible.length && <p>Không tìm thấy tư liệu phù hợp.</p>}
      {last > 1 && (
        <footer>
          <button disabled={now === 1} onClick={() => setPage(now - 1)}>
            ← Trước
          </button>
          {Array.from({ length: last }, (_, j) => (
            <button key={j} aria-pressed={now === j + 1} onClick={() => setPage(j + 1)}>
              {j + 1}
            </button>
          ))}
          <button disabled={now === last} onClick={() => setPage(now + 1)}>
            Sau →
          </button>
        </footer>
      )}
      {light && <Light {...light} close={close} />}
    </div>
  )
}
