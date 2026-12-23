import { catalog, type Entry } from './catalog'
import { Viewer } from './Viewer'
import { portalLabel } from '@/ctct/portalLabel'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { Images, Radio, Video, ArrowLeft, Search, LayoutGrid, ArrowRight } from 'lucide-react'
import './media.css'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Ảnh và video | Lữ đoàn 283' }
const path = '/da-phuong-tien'
const filters = [
  ['all', 'Tất cả', LayoutGrid],
  ['anh', 'Album ảnh', Images],
  ['video', 'Video', Video],
] as const
const names = { anh: 'Album ảnh', video: 'Video', radio: 'Truyền thanh' }
const format = (d: string) => d.split('-').reverse().join('/')
export default async function Center({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const value = (k: string) => (typeof params[k] === 'string' ? params[k].trim() : '')
  if (value('loai') === 'radio') redirect('/truyen-thanh')
  const kind = filters.find(([k]) => k === value('loai'))?.[0] || 'all'
  const q = value('q').slice(0, 100),
    year = /^\d{4}$/.test(value('nam')) ? value('nam') : ''
  const all = (await catalog()).filter((e) => e.kind !== 'radio')
  const pool = all.filter(
    (e) =>
      (!year || e.date.startsWith(year)) &&
      portalLabel(
        [e.title, e.info, ...e.tags, ...e.items.map((m) => m.caption)].join(' '),
      ).includes(portalLabel(q)),
  )
  const list = pool.filter((e) => kind === 'all' || e.kind === kind)
  const pages = Math.max(1, Math.ceil(list.length / 12))
  const page = Math.min(pages, Math.max(1, parseInt(value('trang'), 10) || 1))
  function url(k: string, n = 1, id = '') {
    const a = new URLSearchParams()
    if (k !== 'all') a.set('loai', k)
    if (q) a.set('q', q)
    if (year) a.set('nam', year)
    if (n > 1) a.set('trang', String(n))
    if (id) a.set('xem', id)
    return path + (a.size ? '?' + a : '')
  }
  if (value('xem')) {
    const e = all.find((e) => e.id === value('xem') && e.kind !== 'radio')
    if (!e) notFound()
    return (
      <div className="ct-wrap mx">
        <div className="mx-line">
          <Link href={url(kind, page)}>
            <ArrowLeft />
            Ảnh và video
          </Link>
          <Link href={e.source}>
            Xem bài gốc <ArrowRight />
          </Link>
        </div>
        <h1>{e.title}</h1>
        <p className="mx-date">
          {names[e.kind]} · {format(e.date)} · {e.items.length} {e.kind === 'anh' ? 'ảnh' : 'video'}
        </p>
        {e.info && e.info !== e.title && <p className="mx-description">{e.info}</p>}
        <Viewer key={e.id} title={e.title} video={e.kind === 'video'} items={e.items} />
      </div>
    )
  }
  function tile(e: Entry) {
    const Icon = e.kind === 'anh' ? Images : e.kind === 'video' ? Video : Radio
    return (
      <Link
        prefetch={false}
        key={e.id}
        className="mx-card"
        href={
          e.kind === 'radio' ? '/truyen-thanh?so=' + e.id.slice(6) + '-0' : url(kind, page, e.id)
        }
      >
        <div className={'mx-cover mx-' + e.kind}>
          {e.cover ? <img loading="lazy" src={e.cover.src} alt={e.cover.alt} /> : <Icon />}
          <span>
            <Icon />
            {e.items.length} {e.kind === 'anh' ? 'ảnh' : e.kind === 'video' ? 'video' : 'bản thu'}
          </span>
        </div>
        <div className="mx-copy">
          <div>
            <b>{names[e.kind]}</b>
            <time>{format(e.date)}</time>
          </div>
          <h2>{e.title}</h2>
        </div>
      </Link>
    )
  }
  return (
    <div className="ct-wrap mx">
      <div className="mx-line">
        <h1>Ảnh và video</h1>
        <Link href="/truyen-thanh">
          <Radio />
          Phòng nghe <ArrowRight />
        </Link>
      </div>
      <nav>
        {filters.map(([k, label, Icon]) => (
          <Link
            key={k}
            prefetch={false}
            href={url(k)}
            aria-current={k === kind ? 'page' : undefined}
          >
            <Icon />
            {label}
            <span>{k === 'all' ? pool.length : pool.filter((e) => e.kind === k).length}</span>
          </Link>
        ))}
      </nav>
      <form action={path} key={q + ':' + year + ':' + kind}>
        <input type="hidden" name="loai" value={kind} />
        <input
          name="q"
          type="search"
          defaultValue={q}
          maxLength={100}
          aria-label="Từ khóa"
          placeholder="Tìm sự kiện, chủ đề, chú thích ảnh…"
        />
        <select name="nam" aria-label="Năm" defaultValue={year}>
          <option value="">Tất cả các năm</option>
          {Array.from(new Set([...all.map((e) => e.date.slice(0, 4)), year].filter(Boolean)))
            .sort()
            .reverse()
            .map((y) => (
              <option key={y}>{y}</option>
            ))}
        </select>
        <button>
          <Search />
          Tìm kiếm
        </button>
        {(q || year) && <Link href={kind === 'all' ? path : path + '?loai=' + kind}>Xóa lọc</Link>}
      </form>
      <div className="mx-grid">{list.slice((page - 1) * 12, page * 12).map(tile)}</div>
      {!list.length && (
        <p>
          Chưa có nội dung phù hợp. <Link href={path}>Xem tất cả</Link>
        </p>
      )}
      {pages > 1 && (
        <div className="ct-pager">
          {page > 1 && <Link href={url(kind, page - 1)}>← Trước</Link>} Trang {page} / {pages}{' '}
          {page < pages && <Link href={url(kind, page + 1)}>Tiếp →</Link>}
        </div>
      )}
    </div>
  )
}
