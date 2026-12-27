import {Label} from '@/edition32/Label'
import { searchFiles } from '@/modules61/extract'
import { documents, extension } from '@/ctct/docs'
import { portalLabel } from '@/ctct/portalLabel'
import Link from 'next/link'
import { FileText, Download, Search } from 'lucide-react'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Kho tài liệu | Lữ đoàn 283' }
export default async function Library({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>
}) {
  const p = await searchParams
  const get = (k: string) => (typeof p[k] === 'string' ? p[k]!.trim() : '')
  const all = await documents()
  const q = portalLabel(get('q')),
    from = get('tu'),
    until = get('den')
  const eligible = all.filter(
    (d) =>
      (!get('loai') || d.type === get('loai')) &&
      (!get('de') || d.subject === get('de')) &&
      (!from || d.date >= from) &&
      (!until || (!!d.date && d.date <= until)),
  )
  const results = await searchFiles(eligible, q)
  const list = results.filter((d) => d.match)
  if (q) {
    const score = (d: (typeof list)[number]) =>
      portalLabel(d.code) === q
        ? 4
        : portalLabel(d.title) === q
          ? 3
          : portalLabel(d.title).includes(q)
            ? 2
            : portalLabel(d.subject).includes(q)
              ? 1
              : 0
    list.sort((a, b) => score(b) - score(a))
  }
  const pages = Math.max(1, Math.ceil(list.length / 12)),
    page = Math.min(pages, Math.max(1, parseInt(get('trang')) || 1))
  function url(n: number) {
    const s = new URLSearchParams()
    for (const k of ['q', 'loai', 'de', 'tu', 'den']) if (get(k)) s.set(k, get(k))
    s.set('trang', String(n))
    return '/tai-lieu?' + s
  }
  return (
    <div className="ct-wrap lib283">
      <h1>Kho tài liệu</h1>
      <form key={JSON.stringify(p)} action="/tai-lieu">
        <label>
          Từ khóa
          <input
            name="q"
            list="suggest283"
            placeholder="Tên, số hiệu, nội dung tệp…"
            defaultValue={get('q')}
          />
        </label>
        {(['loai', 'de'] as const).map((k) => (
          <label key={k}>
            {k === 'loai' ? 'Loại văn bản' : 'Chủ đề'}
            <select name={k} defaultValue={get(k)}>
              <option value="">Tất cả</option>
              {Array.from(new Set(all.map((d) => (k === 'loai' ? d.type : d.subject))))
                .sort()
                .map((t) => (
                  <option key={t}>{t}</option>
                ))}
            </select>
          </label>
        ))}
        <label>
          Ban hành từ
          <input type="date" name="tu" defaultValue={from} />
        </label>
        <label>
          Đến ngày
          <input type="date" name="den" defaultValue={until} />
        </label>
        <button>
          <Search size={17} />
          Tìm kiếm
        </button>
        <datalist id="suggest283">
          {Array.from(new Set(all.flatMap((d) => [d.code, d.title, d.subject]).filter(Boolean)))
            .slice(0, 150)
            .map((v) => (
              <option key={v} value={v} />
            ))}
        </datalist>
      </form>
      {results.some((d) => d.failed) && (
        <p role="status">
          Một số tệp chưa đọc được hoặc là ảnh quét. Kết quả có thể thiếu nội dung bên trong tệp.
        </p>
      )}
      <div className="libline">
        <b>{list.length} tài liệu</b>
        <Link href="/tai-lieu">Xóa bộ lọc</Link>
      </div>
      {!list.length && (
        <p>
          {from && until && from > until
            ? 'Ngày kết thúc phải từ ngày bắt đầu trở đi.'
            : 'Chưa có tài liệu phù hợp.'}
        </p>
      )}
      {list.slice((page - 1) * 12, page * 12).map((d) => (
        <article key={d.href}>
          <FileText size={28} />
          <section>
            <small>
              {[d.type, d.subject, d.date.split('-').reverse().join('/')]
                .filter(Boolean)
                .join('   ·   ')}
            </small>
            <h2>
              <Link href={d.href}><Label text={d.title}/></Link>
            </h2>
            <p>{[d.code, d.agency].filter(Boolean).join(' — ')}</p>
            {d.snippet && (
              <p>
                <b>Khớp trong tệp · </b>…{d.snippet}…
              </p>
            )}
            {d.summary && (
              <p>
                {d.summary.slice(0, 210)}
                {d.summary.length > 210 ? '…' : ''}
              </p>
            )}
            {d.files.map((m) => (
              <div key={m.id} className="libfile">
                <span>{m.filename} {m.filesize?' · '+Math.ceil(m.filesize/1024)+' KB':''}</span>
                {extension(m) === 'PDF' && (
                  <a href={m.url!} target="_blank" rel="noopener noreferrer">
                    Mở PDF ↗
                  </a>
                )}
                <a href={m.url!} download={m.filename || true}>
                  <Download size={17} />
                  Tải {extension(m)}
                </a>
              </div>
            ))}
          </section>
        </article>
      ))}
      {pages > 1 && (
        <div className="ct-pager">
          {page > 1 && <Link href={url(page - 1)}>← Trước</Link>}
          {page} / {pages}
          {page < pages && <Link href={url(page + 1)}>Tiếp →</Link>}
        </div>
      )}
    </div>
  )
}
