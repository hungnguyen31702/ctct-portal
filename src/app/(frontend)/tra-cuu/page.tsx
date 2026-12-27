import { Label } from '@/edition32/Label'
import { resources } from '@/edition32'
import config from '@payload-config'
import { getPayload } from 'payload'
import { live } from '@/seven/data'
import { documents } from '@/ctct/docs'
import { searchFiles } from '@/modules61/extract'
import { portalLabel as norm, words } from '@/ctct/portalLabel'
import { getEpisodes } from '@/ctct/radio/episodes'
import { chapters } from '@/ctct/radio/chapters'
import { newsWhere } from '@/ctct/sections'
import { catalog } from '../da-phuong-tien/catalog'
import Link from 'next/link'
import { Search, ArrowUpRight } from 'lucide-react'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Tra cứu | Sổ tay số 283' }
const kinds = [
  'Tất cả',
  'Chuyên đề',
  'Tài liệu',
  'Tin bài',
  'Truyền thanh',
  'Hành trình 283',
  'Đề kiểm tra',
  'Thao trường số',
  'Dấu chân Bộ đội Cụ Hồ',
]
async function find(q: string) {
  const db = await getPayload({ config })
  const tokens = q.split(' ').slice(0, 20)
  const hit = (s: string) => {
    const t = norm(s)
    return tokens.every((w) => t.includes(w))
  }
  const rows: { title: string; kind: number; href: string; note: string; score: number }[] = []
  function add(kind: number, title: string, href: string, note: string, boost = false) {
    const t = norm(title)
    rows.push({
      kind,
      title,
      href,
      note: note.slice(0, 255),
      score: boost || t === q ? 4 : t.includes(q) ? 3 : hit(title) ? 2 : 1,
    })
  }
  const [topics, docs, articles, audio, assets, exams] = await Promise.all([
    live(db),
    documents(),
    db.find({
      collection: 'posts',
      where: await newsWhere(db),
      depth: 0,
      pagination: false,
      overrideAccess: false,
      select: { slug: true, title: true, content: true, meta: true },
    }),
    getEpisodes(),
    catalog(),
    db.find({
      collection: 'de-thi',
      where: { active: { equals: true } },
      depth: 0,
      pagination: false,
    }),
  ])
  for (const t of topics)
    if (
      hit([t.title, t.goal, t.subject, ...t.slides.flatMap((s) => [s.heading, s.body])].join(' '))
    )
      add(1, t.title, '/hoc-tap/' + t.id, t.goal)
  const found = await searchFiles(docs, q)
  for (const d of found)
    if (d.match)
      add(
        2,
        d.title,
        d.href,
        d.snippet
          ? 'Trong tệp · ' + d.snippet
          : [d.code, d.subject, d.agency].filter(Boolean).join(' · '),
        norm(d.code) === q,
      )
  for (const a of articles.docs)
    if (
      !rows.some((r) => r.href === '/posts/' + a.slug) &&
      hit([a.title, a.meta?.description, words(a.content?.root)].join(' '))
    )
      add(3, a.title, '/posts/' + a.slug, a.meta?.description || 'Mở bài viết')
  for (const e of audio) {
    const part = e.single && chapters(e.script).find((c) => hit(c.title + ' ' + c.body))
    if (part || hit([e.title, e.script, ...e.topics].join(' ')))
      add(
        4,
        e.title,
        '/truyen-thanh?so=' + e.id + (part ? '&giay=' + part.seconds : ''),
        part ? 'Nghe từ ' + part.stamp + ' · ' + part.title : 'Mở phòng nghe',
      )
  }
  for (const a of assets)
    if (
      a.kind !== 'radio' &&
      hit([a.title, a.info, ...a.tags, ...a.items.map((i) => i.caption)].join(' '))
    )
      add(
        5,
        a.title,
        '/da-phuong-tien?xem=' + encodeURIComponent(a.id),
        a.kind === 'anh' ? 'Album ảnh' : 'Video',
      )
  for (const e of exams.docs)
    if (hit(e.title)) add(6, e.title, '/kiem-tra?de=' + e.id, e.questions.length + ' câu hỏi')
  for (const x of resources()) {
    const sim = x.kind === 'sim',
      note = [x.place, x.type, x.body, x.nodes?.[0]?.body].filter(Boolean).join(' · ')
    if (hit([x.title, note, sim ? 'thao trường số' : 'dân vận dấu chân bộ đội cụ hồ'].join(' ')))
      add(
        sim ? 7 : 8,
        (x.demo ? '[MẪU 283] ' : '') + x.title,
        (sim ? '/thao-truong-so' : '/dan-van') + '?id=' + encodeURIComponent(x.id),
        note,
      )
  }
  return { rows: rows.sort((a, b) => b.score - a.score), failed: found.some((d) => d.failed) }
}
export default async function Lookup({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; k?: string; p?: string }>
}) {
  const p = await searchParams,
    q = typeof p.q === 'string' ? p.q.trim().slice(0, 150) : '',
    key = norm(q)
  const { rows, failed } = key ? await find(key) : { rows: [], failed: false }
  const k = kinds[Number(p.k)] ? Number(p.k) : 0
  const list = rows.filter((r) => !k || r.kind === k)
  const total = Math.max(1, Math.ceil(list.length / 15)),
    page = Math.min(total, Math.max(1, parseInt(p.p || '1') || 1))
  const url = (n: number, i = 1) => '/tra-cuu?q=' + encodeURIComponent(q) + '&k=' + n + '&p=' + i
  return (
    <div className="wrap7 seven find7">
      <h1>Tra cứu toàn hệ thống</h1>
      <form action="/tra-cuu" key={q}>
        <input
          name="q"
          aria-label="Từ khóa"
          defaultValue={q}
          required
          maxLength={150}
          placeholder="Nhập từ khóa hoặc số hiệu…"
        />
        <button>
          <Search size={17} /> Tra cứu
        </button>
      </form>
      <p>
        <Link href={'/tai-lieu?q=' + encodeURIComponent(q)}>
          Lọc văn bản theo loại, chủ đề, ngày ban hành ↗
        </Link>{' '}
        · <Link href={'/search?q=' + encodeURIComponent(q)}>Lọc tin bài ↗</Link>
      </p>
      {!list.length && (
        <section className="hint32">
          <Search />
          <b>{key ? 'Thử từ khóa khác' : 'Gợi ý tra cứu'}</b>
          {['Dân vận', 'Góc đọc sách', 'Mâu thuẫn', 'Pháp luật'].map((t) => (
            <Link key={t} href={'/tra-cuu?q=' + encodeURIComponent(t)}>
              {t}
            </Link>
          ))}
          <Link href="/tai-lieu">Tài liệu mới →</Link>
        </section>
      )}
      {key && (
        <>
          <div className="pills7">
            {kinds.map((kind, i) => (
              <Link key={kind} prefetch={false} href={url(i)} aria-current={k === i}>
                {kind} ({i ? rows.filter((x) => x.kind === i).length : rows.length})
              </Link>
            ))}
          </div>
          {failed && (
            <p>
              Một số tệp không đọc được hoặc là bản quét. Kết quả có thể thiếu nội dung trong tệp.
            </p>
          )}
          {!list.length && <p>Không có kết quả phù hợp. Hãy thử cụm từ ngắn hơn.</p>}
          {list.slice((page - 1) * 15, page * 15).map((r) => (
            <Link key={r.href} className="row7" href={r.href} prefetch={false}>
              <div>
                <small>{kinds[r.kind]}</small>
                <h3>
                  <Label text={r.title} />
                </h3>
                <p>{r.note}</p>
              </div>
              <ArrowUpRight />
            </Link>
          ))}
          {total > 1 && (
            <nav className="pills7">
              {page > 1 && <Link href={url(k, page - 1)}>← Trước</Link>}
              {page} / {total}
              {page < total && <Link href={url(k, page + 1)}>Tiếp →</Link>}
            </nav>
          )}
        </>
      )}
    </div>
  )
}
