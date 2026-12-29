import config from '@payload-config'
import { getPayload } from 'payload'
import '@/home39/home.css'
import { feed, pretty } from './feed8'
import { Front } from '@/new38/Front'
import { getEpisodes } from '@/ctct/radio/episodes'

import { resources } from '@/edition32'
import type { ArchiveBlock } from '@/payload-types'
import { documents } from '@/ctct/docs'
import { portalLabel } from '@/ctct/portalLabel'
import { MapPin, Star } from 'lucide-react'
import Link from 'next/link'
import './news8.css'
export async function Home({ selected }: { selected?: ArchiveBlock['selectedDocs'] }) {
  const db = await getPayload({ config })
  const [all, docs, episodes, exam] = await Promise.all([
    feed(),
    documents(),
    getEpisodes(true),
    db.find({
      collection: 'de-thi',
      where: { active: { equals: true } },
      sort: '-id',
      limit: 1,
      depth: 0,
      select: { pass: true },
    }),
  ])
  const pass = exam.docs[0]?.pass
  const pins = (selected || []).map((d) =>
    typeof d.value === 'object' && d.value ? d.value.id : d.value,
  )
  const pool = all
    .filter((x) => !x.audio && !x.doc)
    .map((x) => {
      const t = portalLabel(x.title),
        tags = portalLabel(x.tags.join(' '))
      const slug = tags.includes('phap luat')
        ? 'phap-luat'
        : tags.includes('giao duc chinh tri')
          ? 'giao-duc-chinh-tri'
          : /guong|nguoi tot/.test(tags)
            ? 'guong-dien-hinh'
            : ''
      const tag = /hoi thi|cuoc thi/.test(t)
        ? 'Hội thi'
        : /dan van|ba con|cung dia phuong|nong thon/.test(t)
          ? 'Dân vận'
          : /van hoa|the thao|van nghe/.test(t)
            ? 'Văn hóa · Thể thao'
            : /thi dua/.test(t)
              ? 'Thi đua'
              : x.tags.find((v) => !/^tin /i.test(v)) || 'Hoạt động'
      return {
        id: x.id,
        minutes: x.minutes,
        summary: x.summary,
        slug,
        tag,
        date: pretty(x.date),
        href: x.href,
        title: x.title,
        image: x.image || null,
        rank: pins.includes(x.id) ? 100 : (x.image ? 4 : 0) + (x.unit ? 2 : 0),
      }
    })
  const unique = [...new Map(pool.map((x) => [x.id, x])).values()]
  const lead = [...unique]
    .sort(
      (a, b) => b.rank - a.rank || (a.rank === 100 ? pins.indexOf(a.id) - pins.indexOf(b.id) : 0),
    )
    .slice(0, 4)
  const stories = [...lead, ...unique.filter((x) => !lead.includes(x)).slice(0, 3)]
  const today = new Date(Date.now() + 25200000).toISOString().slice(0, 10)
  const items = resources().filter((x) => !x.demo)
  const samples = resources().filter((x) => x.demo && /^m\d+$/.test(x.id))
  const sims = resources().filter((x) => x.kind === 'sim').length
  const archive = all.filter((x) => x.album || x.video)
  return (
    <div className="home32 cover39">
      <div className="wrap7">
        <Front
          stories={stories}
          episode={
            episodes[0] ? { title: episodes[0].title, id: String(episodes[0].id) } : undefined
          }
          overdue={items
            .filter((item) => {
              const d = item as typeof item & { date?: string; checks?: Record<number, unknown> }
              if (d.kind !== 'map' || !d.date) return false
              return [3, 6, 12].some((m) => {
                const dt = new Date(d.date! + 'T00:00:00Z')
                if (!isFinite(+dt)) return false
                const day = dt.getUTCDate()
                dt.setUTCMonth(dt.getUTCMonth() + m, 1)
                dt.setUTCDate(
                  Math.min(
                    day,
                    new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 0)).getUTCDate(),
                  ),
                )
                return !d.checks?.[m] && dt.toISOString().slice(0, 10) <= today
              })
            })
            .map((x) => x.place || '')}
        />
      </div>
      <section className="modules39">
        <div className="wrap7">
          <h2>CÁC PHÂN HỆ TRỌNG TÂM</h2>
          <p>Hệ thống các phần mềm và ứng dụng nghiệp vụ</p>
          <div className="tiles39">
            {[
              [
                '/thao-truong-so',
                'Thao trường số',
                'Xử lý tình huống, điều hành sinh hoạt và thảo luận nhóm.',
                'Thực hành ngay',
              ],
              [
                '/dan-van',
                'Dấu chân Bộ đội Cụ Hồ',
                'Bản đồ hoạt động dân vận, giúp dân và theo dõi sau bàn giao.',
                'Xem bản đồ',
              ],
              [
                '/kiem-tra',
                'Kiểm tra nhận thức',
                pass
                  ? 'Ôn luyện và làm bài. Mức đạt của đề mới nhất.'
                  : 'Ôn luyện, kiểm tra và xem lại kết quả.',
                'Làm bài kiểm tra',
              ],
              [
                '/hanh-trinh-283',
                'Hành trình 283',
                'Biên niên lịch sử và truyền thống hơn 60 năm của Lữ đoàn.',
                'Khám phá tư liệu',
              ],
            ].map(([url, t, desc, cta], i) => (
              <Link href={url} key={url}>
                <small>{t}</small>
                <strong>{t}</strong>
                <p>{desc}</p>
                <b>{cta}　→</b>
                {i === 1 && (
                  <div className="pin39">
                    <MapPin />
                  </div>
                )}
                {i === 2 && !!pass && (
                  <span style={{ background: 'conic-gradient(#204662 ' + pass + '%,#d3d5ce 0)' }}>
                    <em>{pass}%</em>
                  </span>
                )}
                {i === 3 && (
                  <img src={archive.find((x) => x.image)?.image || '/heritage38/unit.jpg'} alt="" />
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="numbers39">
        <div className="wrap7">
          <strong>
            <Star fill="currentColor" /> THỐNG KÊ HOẠT ĐỘNG
          </strong>
          {[
            [unique.length, 'Tin bài'],
            [docs.length, 'Tài liệu'],
            [sims, 'Tình huống'],
            [items.filter((x) => x.kind === 'map').length, 'Hồ sơ dân vận'],
            [samples.length, 'Hồ sơ dân vận mẫu'],
            [archive.length, 'Mốc Hành trình 283'],
          ]
            .filter(([v]) => Number(v) > 0)
            .map(([v, t]) => (
              <span key={t}>
                <b>{v}</b> {t}
              </span>
            ))}
        </div>
      </section>
    </div>
  )
}
