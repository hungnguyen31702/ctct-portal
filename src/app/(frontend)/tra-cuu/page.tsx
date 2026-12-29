import { extension } from '@/ctct/docs'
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
import { Search } from 'lucide-react'
import Results from '@/search42/Results'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Tra cứu | Sổ tay số 283' }
const badges = [
  '',
  'Chuyên đề',
  'Tài liệu',
  'Bài viết',
  'Bản thu',
  'Tư liệu lịch sử',
  'Đề kiểm tra',
  'Tình huống',
  'Hồ sơ dân vận',
  'Tư liệu lịch sử',
]
async function find(q: string) {
  const date = (d?: string | null) =>
    d ? new Date(d).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) : ''
  const db = await getPayload({ config })
  const tokens = q.split(' ').slice(0, 20)
  const hit = (s: string) => {
    const t = norm(s)
    return tokens.every((w) => t.includes(w))
  }
  const rows: {
    title: string
    kind: number
    href: string
    note: string
    score: number
    badge: string
    td: boolean
    meta: string
    pdf: string
  }[] = []
  function add(
    kind: number,
    title: string,
    href: string,
    note: string,
    boost = false,
    badge = badges[kind],
    meta = '',
    pdf = '',
    extra = '',
  ) {
    const t = norm(title)
    rows.push({
      kind,
      badge,
      meta,
      pdf,
      td:
        kind === 9 ||
        /\b(tieu doan 3|nguyen viet xuan|nvx)\b/.test(norm([title, note, meta, extra].join(' '))),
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
      select: { slug: true, publishedAt: true, title: true, content: true, meta: true },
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
  for (const [title, href, note] of [
    [
      'Tiểu đoàn 3 · Trận địa Nguyễn Viết Xuân',
      '/hanh-trinh-283?tab=tieu-doan-3',
      'Di sản Tiểu đoàn 3 · NVX · Tư liệu truyền thống · Cha Lo, Quảng Bình',
    ],
    [
      'Bản đồ lịch sử Quân khu 4',
      '/hanh-trinh-283?tab=ban-do',
      'Tư liệu 03/6/1957 · Thanh Hóa, Nghệ An, Hà Tĩnh, Quảng Bình, Quảng Trị, Thừa Thiên – Huế',
    ],
  ]) {
    if (hit(title + ' ' + note)) add(href.endsWith('3') ? 9 : 5, title, href, note)
  }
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
        d.snippet ? 'Trong tệp · ' + d.snippet : d.summary || d.subject || d.type,
        norm(d.code) === q,
        'Tài liệu · ' + Array.from(new Set(d.files.map(extension))).join(' / '),
        [d.agency, d.date && 'Ban hành ' + date(d.date), d.code].filter(Boolean).join(' · '),
        d.files.find((f) => extension(f) === 'PDF')?.url || '',
        d.terms,
      )
  for (const a of articles.docs)
    if (
      !rows.some((r) => r.href === '/posts/' + a.slug) &&
      hit([a.title, a.meta?.description, words(a.content?.root)].join(' '))
    )
      add(
        3,
        a.title,
        '/posts/' + a.slug,
        a.meta?.description || words(a.content?.root).slice(0, 200),
        false,
        badges[3],
        ['Tin đơn vị', date(a.publishedAt)].filter(Boolean).join(' · '),
        '',
        words(a.content?.root),
      )
  for (const e of audio) {
    const part = e.single && chapters(e.script).find((c) => hit(c.title + ' ' + c.body))
    if (part || hit([e.title, e.script, ...e.topics].join(' ')))
      add(
        4,
        e.title,
        '/truyen-thanh?so=' + e.id + (part ? '&giay=' + part.seconds : ''),
        part
          ? 'Nghe từ ' + part.stamp + ' · ' + part.title
          : e.script.slice(0, 180) || 'Mở phòng nghe',
        false,
        part ? 'Bản thu · ' + part.stamp : 'Bản thu',
        ['Truyền thanh 283', date(e.date), e.topics[0]].filter(Boolean).join(' · '),
        '',
        e.script,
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
        a.info || a.tags.join(' · '),
        false,
        a.kind === 'anh' ? 'Album ảnh' : 'Video',
        [
          'Hành trình 283',
          date(a.date),
          a.items.length + (a.kind === 'anh' ? ' ảnh' : ' video'),
        ].join(' · '),
        '',
        a.tags.join(' '),
      )
  for (const e of exams.docs)
    if (hit(e.title)) add(6, e.title, '/kiem-tra?de=' + e.id, e.questions.length + ' câu hỏi')
  for (const x of resources()) {
    if (
      x.kind === 'map' &&
      x.demo &&
      /^m[0-9]+$/.test(x.id) &&
      rows.some(
        (r) =>
          r.kind === 8 &&
          r.title === '[MẪU 283] ' + x.title &&
          r.note.startsWith((x.place || '') + ' · ' + x.type),
      )
    )
      continue
    const sim = x.kind === 'sim',
      note = [x.place, x.type, x.body, x.nodes?.[0]?.body].filter(Boolean).join(' · ')
    if (hit([x.title, note, sim ? 'thao trường số' : 'dân vận dấu chân bộ đội cụ hồ'].join(' ')))
      add(
        sim ? 7 : 8,
        (x.demo ? '[MẪU 283] ' : '') + x.title,
        (sim ? '/thao-truong-so' : '/dan-van') + '?id=' + encodeURIComponent(x.id),
        note,
        false,
        badges[sim ? 7 : 8] + (x.demo ? ' · Mẫu' : ''),
        [x.place, x.type].filter(Boolean).join(' · '),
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
  return (
    <div className="wrap7 lookup42">
      <small>SỔ TAY 283　/　TÌM KIẾM HỢP NHẤT</small>
      <h1>Tra cứu toàn hệ thống</h1>
      <form action="/tra-cuu" key={q}>
        <input
          name="q"
          type="search"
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
      <p>Tìm xuyên suốt các phân hệ　·　Mẹo nhấn Ctrl + K từ mọi trang để mở nhanh ô tra cứu</p>
      {!key && (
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
      <Results key={'results-'+q} q={q} rows={rows} failed={failed} />
    </div>
  )
}
