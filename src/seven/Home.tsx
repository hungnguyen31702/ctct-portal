import { feed, pretty } from './feed8'
import { News, Topics, Count } from '@/edition32/News'
import { Label } from '@/edition32/Label'
import { resources } from '@/edition32'
import type { ArchiveBlock } from '@/payload-types'
import { documents, extension } from '@/ctct/docs'
import { portalLabel } from '@/ctct/portalLabel'
import { Target, MapPin, PenLine, Film, FileText, Download } from 'lucide-react'
import Link from 'next/link'
import './news8.css'
export async function Home({ selected }: { selected?: ArchiveBlock['selectedDocs'] }) {
  const [all, docs] = await Promise.all([feed(), documents()])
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
        slug,
        tag,
        date: pretty(x.date),
        href: x.href,
        title: x.title,
        image: x.image || null,
        rank: pins.includes(x.id) ? 100 : (x.image ? 4 : 0) + (x.unit ? 2 : 0),
      }
    })
  const items = resources().filter((x) => !x.demo)
  return (
    <div className="wrap7 home32">
      <News pool={[...pool].sort((a, b) => b.rank - a.rank).slice(0, 6)} />
      <h2>Các phân hệ trọng tâm</h2>
      <div className="quick32">
        {(
          [
            [
              '/thao-truong-so',
              Target,
              'Thao trường số',
              'Thực hành xử lý tình huống',
              'Vào thực hành',
            ],
            [
              '/dan-van',
              MapPin,
              'Dấu chân Bộ đội Cụ Hồ',
              'Hồ sơ dân vận và theo dõi sau bàn giao',
              'Xem bản đồ',
            ],
            [
              '/kiem-tra',
              PenLine,
              'Kiểm tra nhận thức',
              'Đề kiểm tra và lịch sử làm bài',
              'Làm bài kiểm tra',
            ],
            [
              '/da-phuong-tien',
              Film,
              'Hành trình 283',
              'Tư liệu ảnh, phim và các dấu mốc',
              'Xem tư liệu',
            ],
          ] as const
        ).map(([url, Icon, t, p, a]) => (
          <Link key={url} href={url}>
            <strong>
              <Icon />
              {t}
            </strong>
            <p>{p}</p>
            <b>{a}　→</b>
          </Link>
        ))}
      </div>
      <div className="bottom32">
        <Topics
          data={['giao-duc-chinh-tri', 'phap-luat', 'guong-dien-hinh'].flatMap((slug) =>
            pool.filter((x) => x.slug === slug).slice(0, 3),
          )}
        />
        <section>
          <h2>
            Tài liệu & văn bản mới<Link href="/tai-lieu">Kho tài liệu →</Link>
          </h2>
          {docs.slice(0, 4).map((d) => {
            const f = d.files[0]
            return (
              <div className="doc32" key={d.href}>
                <FileText />
                <Link href={d.href}>
                  <b>
                    <Label text={d.title} />
                  </b>
                  <small>
                    {[
                      extension(f),
                      d.code,
                      d.subject,
                      pretty(d.date),
                      f.filesize ? Math.ceil(f.filesize / 1024) + ' KB' : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </small>
                </Link>
                <a
                  title="Tải tệp"
                  aria-label={'Tải ' + d.title}
                  href={f.url!}
                  download={f.filename || true}
                >
                  <Download />
                </a>
              </div>
            )
          })}
          {!docs.length && <p>Chưa có tài liệu được xuất bản.</p>}
        </section>
      </div>
      <div className="stats32">
        {[
          [pool.length, 'Tin bài'],
          [docs.length, 'Tài liệu'],
          [items.filter((x) => x.kind === 'sim').length, 'Tình huống ngoài bộ mẫu'],
          [items.filter((x) => x.kind === 'map').length, 'Hồ sơ dân vận thực tế'],
        ].map(([v, t]) => (
          <div key={t}>
            <Count n={Number(v)} /> {t}
          </div>
        ))}
      </div>
    </div>
  )
}
