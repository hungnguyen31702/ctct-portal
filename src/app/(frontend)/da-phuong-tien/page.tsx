import '@/radio33/journey.css'
import { Zoom } from '@/edition32/Zoom'
import { Label } from '@/edition32/Label'
import Show from '@/journey28/Show'
import { catalog, type Entry } from './catalog'
import { Viewer } from './Viewer'
import { portalLabel } from '@/ctct/portalLabel'
import { notFound, redirect } from 'next/navigation'
import { Images, Film, Search, ArrowRight, Clock3 } from 'lucide-react'
import './media.css'
import '@/journey28/archive.css'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Hành trình 283 · Biên niên ảnh và phim' }
const base = '/da-phuong-tien'
const display = (date: string) => date.split('-').reverse().join('/')
const key = (e: Entry) => e.id.replace(/^(anh|video)-/, '')
const label = (e: Entry) => e.items.length + (e.kind === 'anh' ? ' ảnh' : ' video')
export default async function Archive({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const p = await searchParams
  const param = (k: string) => (typeof p[k] === 'string' ? p[k].trim() : '')
  const kind = param('loai'),
    year = /^(?:\d{4}|1965-1975|1976-1989|1990-2015|2016-9999)$/.test(param('nam'))
      ? param('nam')
      : '',
    q = param('q').slice(0, 100),
    grid = param('kieu') === 'luoi',
    topic = param('chu-de'),
    newest = param('thu') !== 'cu'
  if (kind === 'radio') redirect('/truyen-thanh')
  const entries = (await catalog()).filter((e) => e.kind !== 'radio')
  const grouped = new Map<string, Entry[]>()
  for (const e of entries) {
    const id = key(e)
    grouped.set(id, [...(grouped.get(id) || []), e])
  }
  const all = Array.from(grouped.values())
  if (!newest) all.reverse()
  const years = Array.from(new Set(all.map(([e]) => e.date.slice(0, 4))))
    .sort()
    .reverse()
  const pool = all.filter(
    (es) =>
      (!topic || es.some((e) => e.tags.includes(topic))) &&
      (!['anh', 'video'].includes(kind) || es.some((e) => e.kind === kind)) &&
      portalLabel(
        es
          .flatMap((e) => [
            e.title,
            e.info,
            ...e.tags,
            ...e.items.flatMap((i) => [i.alt, i.caption]),
          ])
          .join(' '),
      ).includes(portalLabel(q)),
  )
  const periods = ['1965-1975', '1976-1989', '1990-2015', '2016-9999']
  const inside = (date: string, range: string) => {
    const [a, b] = range.split('-')
    return b ? date.slice(0, 4) >= a && date.slice(0, 4) <= b : date.startsWith(a)
  }
  const events = pool.filter(([e]) => inside(e.date, year))
  const photos33 = events
    .flatMap((es, n) =>
      es.filter((e) => e.kind === 'anh').flatMap((e) => e.items.map((it) => ({ it, e, n }))),
    )
    .slice(0, 6)
  const count = Math.max(1, Math.ceil(events.length / 10)),
    page = Math.min(count, Math.max(1, parseInt(param('trang')) || 1))
  function href(v: Record<string, string | number> = {}) {
    const a = new URLSearchParams()
    for (const [k, val] of Object.entries({
      nam: year,
      q,
      loai: kind,
      thu: newest ? 'moi' : 'cu',
      kieu: grid ? 'luoi' : '',
      'chu-de': topic,
      ...v,
    }))
      if (val) a.set(k, String(val))
    return base + (a.size ? '?' + a : '')
  }
  const pick = (es: Entry[]) => es.find((e) => e.kind === kind) || es[0]
  const selected = param('xem')
  if (selected) {
    const e = entries.find((e) => e.id === selected)
    if (!e) notFound()
    const index = events.findIndex((es) => key(es[0]) === key(e))
    const near = (i: number) => href({ xem: pick(events[i]).id, trang: Math.floor(i / 10) + 1 })
    return (
      <div className="wrap7 mx arc28 detail28">
        <div className="rail28">
          <a href={href({ trang: page }) + '#moc-' + key(e)}>← Hành trình 283</a>
          <a href={e.source}>Đọc bài gốc ↗</a>
        </div>
        <small>
          {e.eventDate ? 'Ngày sự kiện' : 'Ngày đăng'} · {display(e.date)}
        </small>
        <h1>
          <Label text={e.title} />
        </h1>
        <div className="actions28">
          {grouped.get(key(e))!.map((x) => (
            <a
              key={x.id}
              aria-current={x.id === selected ? 'page' : undefined}
              href={href({ xem: x.id, trang: page })}
            >
              {label(x)}
            </a>
          ))}
        </div>
        <Viewer key={e.id} title={e.title} items={e.items} video={e.kind === 'video'} />
        {e.info && e.info !== e.title && <p>{e.info}</p>}
        <div className="rail28">
          {index > 0 && <a href={near(index - 1)}>← {events[index - 1][0].title}</a>}
          {index >= 0 && index < events.length - 1 && (
            <a href={near(index + 1)}>{events[index + 1][0].title} →</a>
          )}
        </div>
      </div>
    )
  }
  return (
    <section className="wrap7 arc28">
      <a href="/hanh-trinh-283?tab=kho">← Hành trình 283 · Kho tư liệu</a>
      <div className="rail28">
        <div>
          <small>Lữ đoàn PPK 283　 /　 Tư liệu ảnh và phim</small>
          <h1>Hành trình 283</h1>
        </div>
        <div className="head28">
          <a aria-current={!grid ? 'page' : undefined} href={href({ kieu: '' })}>
            ☰　Dòng thời gian
          </a>
          <a aria-current={grid ? 'page' : undefined} href={href({ kieu: 'luoi' })}>
            ⊞　Lưới ảnh
          </a>
          {events.length > 0 && (
            <Show
              slides={events.flatMap((es) =>
                es
                  .filter((x) => !['anh', 'video'].includes(kind) || kind === x.kind)
                  .map((x) => ({
                    title: x.title,
                    src: x.items[0].src,
                    video: x.kind === 'video',
                    date: (x.eventDate ? 'Sự kiện ' : 'Ngày đăng ') + display(x.date),
                  })),
              )}
            />
          )}
        </div>
      </div>
      <form action={base} className="tools28">
        <label>
          <Search size={19} />
          <input
            type="search"
            aria-label="Tìm tư liệu"
            name="q"
            defaultValue={q}
            maxLength={100}
            placeholder="Tìm sự kiện, chủ đề hoặc chú thích…"
          />
        </label>
        <select aria-label="Loại tư liệu" name="loai" defaultValue={kind}>
          <option value="">Ảnh và video</option>
          <option value="anh">Có ảnh</option>
          <option value="video">Có video</option>
        </select>
        <input name="kieu" type="hidden" value={grid ? 'luoi' : ''} />
        <select aria-label="Chủ đề" name="chu-de" defaultValue={topic}>
          <option value="">Tất cả chủ đề</option>
          {Array.from(new Set(entries.flatMap((x) => x.tags))).map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select aria-label="Thứ tự" name="thu" defaultValue={newest ? 'moi' : 'cu'}>
          <option value="cu">Cũ đến mới</option>
          <option value="moi">Mới đến cũ</option>
        </select>
        <select name="nam" aria-label="Năm hoặc giai đoạn" defaultValue={year}>
          <option value="">Mọi năm</option>
          {periods.map((y) => (
            <option key={y} value={y}>
              {y.replace('9999', 'nay')}
            </option>
          ))}
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
        <button>Lọc tư liệu</button>
        {(q || year || kind || !newest || topic) && <a href={base}>Đặt lại</a>}
      </form>
      <nav className="eras33" aria-label="Giai đoạn">
        {['', ...periods].map((y) => (
          <a key={y} href={href({ nam: y })} aria-current={year === y ? 'page' : undefined}>
            {y.replace('9999', 'nay').replace('-', ' – ') || 'Tất cả'}{' '}
            <span>{pool.filter(([e]) => inside(e.date, y)).length}</span>
          </a>
        ))}
        <b>{events.length} mốc tư liệu</b>
      </nav>
      <div className={'layout28 journey33 ' + (grid ? 'tiles32' : 'axis33')}>
        <div>
          {events.slice((page - 1) * 10, page * 10).map((es, i) => {
            const e = pick(es),
              photos = es.find((x) => x.kind === 'anh')?.items || [],
              url = href({ xem: e.id, trang: page })
            return (
              <article id={'moc-' + key(e)} key={e.id}>
                <strong className="year33" aria-hidden="true">
                  {e.date.slice(0, 4)}
                </strong>
                <div className="date28">
                  <time dateTime={e.date}>{display(e.date)}</time>{' '}
                  {e.eventDate ? 'Sự kiện' : 'Ngày đăng'}
                  <span>{e.tags[0]}</span>
                </div>
                <div className={'event28 ' + (!i ? 'first28' : '')}>
                  <div>
                    <a className="image28" href={url} aria-label={'Mở ' + e.title}>
                      {e.cover ? (
                        <img loading={i ? 'lazy' : 'eager'} src={e.cover.src} alt={e.cover.alt} />
                      ) : (
                        <video
                          muted
                          playsInline
                          preload="metadata"
                          src={e.items[0].src + '#t=0.1'}
                        />
                      )}
                      <span>
                        {e.kind === 'video' ? <Film size={17} /> : <Images size={17} />} {label(e)}
                      </span>
                    </a>
                    {photos.length > 0 && e.kind === 'anh' && (
                      <Zoom photos={photos.map((x) => x.src)} title={e.title} />
                    )}
                    {photos.length > 1 && (
                      <div className="strip28">
                        {photos.slice(1, 5).map((m) => (
                          <a key={m.src} href={m.src} target="_blank" rel="noreferrer">
                            <img loading="lazy" src={m.src} alt={m.alt || e.title} />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <h2>
                      <a href={url}>
                        <Label text={e.title} />
                      </a>
                    </h2>
                    {e.info && e.info !== e.title && <p>{e.info}</p>}
                    <div className="actions28">
                      {es.map((x) => (
                        <a key={x.id} href={href({ xem: x.id, trang: page })}>
                          Xem {label(x)}
                        </a>
                      ))}
                    </div>
                    <a className="source28" href={e.source}>
                      Đọc bài gốc ↗
                    </a>
                  </div>
                </div>
              </article>
            )
          })}
          {!events.length && (
            <p>
              {all.length ? 'Không tìm thấy mốc phù hợp.' : 'Chưa có ảnh hoặc video đã xuất bản.'}{' '}
              <a href={all.length ? base : '/posts'}>
                {all.length ? 'Xóa bộ lọc' : 'Xem tin đơn vị'} →
              </a>
            </p>
          )}
          {count > 1 && (
            <div className="rail28">
              {page > 1 && <a href={href({ trang: page - 1 })}>← Trước</a>}Trang {page} / {count}
              {page < count && <a href={href({ trang: page + 1 })}>Tiếp →</a>}
            </div>
          )}
        </div>
      </div>
      {!grid && photos33.length > 0 && (
        <section className="album33">
          <h2>
            Ảnh truyền thống <a href={href({ kieu: 'luoi', loai: 'anh' })}>Xem lưới ảnh →</a>
          </h2>
          <div>
            {photos33.map(({ it, e, n }, i) => (
              <div key={i}>
                <img src={it.src} alt={it.alt || e.title} loading="lazy" />
                <Zoom title={e.title} photos={[it.src]} />
                <a href={href({ xem: e.id, trang: Math.floor(n / 10) + 1 })}>{display(e.date)}</a>
              </div>
            ))}
          </div>
        </section>
      )}
    </section>
  )
}
