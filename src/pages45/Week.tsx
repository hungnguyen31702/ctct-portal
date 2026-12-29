'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { CalendarDays, Printer, Clipboard, Newspaper, Mic, Scale, FileText } from 'lucide-react'
import type { Story } from './data'
import { Scale45 } from './Radio'
import './press.css'
import { Peek } from '@/peek46/Peek'
import { Eye } from 'lucide-react'
const day = (s: string) => s.split('-').reverse().join('/')
const url = (s: string) => '/diem-tin?ngay=' + s
const names = [
  'Tin hoạt động đơn vị',
  'Bản tin truyền thanh nội bộ',
  'Pháp luật, gương điển hình & tư liệu',
]
function event(x: Story) {
  const m = x.summary.match(/ngày sự kiện\s*:\s*(\d\d)\/(\d\d)\/(\d{4})/i)
  return m ? m[3] + '-' + m[2] + '-' + m[1] : x.day
}
export function Week45({
  list,
  start,
  range,
  today,
  prev,
  next,
}: {
  list: Story[]
  start: string
  range: string
  today: string
  prev: string
  next: string
}) {
  const [item, show] = useState<Story>()
  const [pub, sort] = useState(false),
    [msg, say] = useState(''),
    router = useRouter()
  const when = (x: Story) => (pub ? x.day : event(x))
  const groups = names
    .map((name, i) => ({
      name,
      Icon: [Newspaper, Mic, Scale][i],
      items: list
        .filter((x) => Math.min(x.kind, 2) === i)
        .sort((a, b) => when(b).localeCompare(when(a))),
    }))
    .filter((g) => g.items.length)
  const year = new Date(Date.parse(start) + 259200000).getUTCFullYear(),
    week = 1 + Math.floor((Date.parse(start) + 259200000 - Date.UTC(year, 0, 1)) / 604800000)
  const text = [
    'ĐIỂM TIN TUẦN ' + range,
    ...groups.flatMap((g) => [
      g.name.toUpperCase(),
      ...g.items.map((x) => day(when(x)) + ' · ' + x.title + '\n' + x.summary),
    ]),
  ].join('\n\n')
  return (
    <div className="press45 week45">
      <Scale45 />
      <small>SỔ TAY SỐ 283　/　TỔNG HỢP THEO TUẦN</small>
      <h1>
        Điểm tin tuần{' '}
        <small>
          KỲ TUẦN {week}/{year}
        </small>
      </h1>
      <section className="filter45">
        <div>
          <Link href={url(prev)}>←　Tuần trước</Link>
          <label>
            Tuần {range} <CalendarDays />
            <input
              aria-label="Chọn tuần"
              type="date"
              value={start}
              onClick={(e) => {
                try {
                  e.currentTarget.showPicker()
                } catch {}
              }}
              onChange={(e) => {
                if (e.target.value) router.push(url(e.target.value))
              }}
            />
          </label>
          <Link href={url(next)}>Tuần sau　→</Link>
        </div>
        <div>
          Sắp xếp theo:{' '}
          {['Ngày sự kiện', 'Ngày đăng'].map((s, i) => (
            <button key={s} aria-pressed={pub === !!i} onClick={() => sort(!!i)}>
              {s}
            </button>
          ))}
        </div>
        <div>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text)
                say('Đã sao chép')
                setTimeout(() => say(''), 2000)
              } catch {
                say('Thủ công')
              }
            }}
          >
            {msg || 'Sao chép điểm tin'} <Clipboard />
          </button>
          <button className="red45" onClick={() => window.print()}>
            Xuất bản in (A4 PDF) <Printer />
          </button>
        </div>
      </section>
      {msg === 'Thủ công' && <textarea readOnly value={text} onFocus={(e) => e.target.select()} />}
      {item && (
        <Peek
          item={item}
          date={day(when(item))}
          group={names[Math.min(item.kind, 2)]}
          close={() => show(undefined)}
        />
      )}
      <div className="digest45">
        <div>
          {!list.length && <p>Chưa có tin đăng trong tuần này.</p>}
          {groups.map(({ name, Icon, items }) => (
            <section key={name}>
              <h2>
                <Icon /> {name} <span>({items.length} nội dung)</span>
              </h2>
              {items.map((x) => (
                <article
                  key={x.href}
                  data-peek={item === x}
                  onClick={(e) => {
                    if (!(e.target as Element).closest('a,button')) show(x)
                  }}
                >
                  <time>{day(when(x))}</time>
                  <div>
                    <div className="peekline46">
                      <Link
                        href={x.href}
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                            e.preventDefault()
                            show(x)
                          }
                        }}
                      >
                        {x.kind === 1 ? '▶　' : ''}
                        {x.title}
                      </Link>
                      <button aria-haspopup="dialog" onClick={() => show(x)}>
                        {item === x ? 'Đang xem nhanh' : 'Xem nhanh'} <Eye />
                      </button>
                    </div>
                    <p>{x.summary.replace(/^Ngày sự kiện:.*?\d{4}\s*[–-]?\s*/i, '')}</p>
                    {x.links.map(([l, u]) => (
                      <Link className="extra45" key={l} href={u}>
                        {l} ↗　
                      </Link>
                    ))}
                  </div>
                </article>
              ))}
            </section>
          ))}
          <Link href={url(today)}>Về tuần này →</Link>
        </div>
        <aside>
          <strong>
            <FileText /> XEM TRƯỚC BẢN IN A4　·　TRẮNG ĐEN
          </strong>
          <div className="paper45">
            <header>QUÂN KHU 4 · LỮ ĐOÀN PHÒNG KHÔNG 283</header>
            <h2>ĐIỂM TIN TUẦN</h2>
            <center>(Từ ngày {range.replace(' – ', ' đến ngày ')})</center>
            {groups.map((g, i) => (
              <section key={g.name}>
                <h3>
                  {i + 1}. {g.name}
                </h3>
                {g.items.map((x, j) => (
                  <p key={x.href}>
                    <span>
                      {i + 1}.{j + 1}. {x.title}
                    </span>
                    <time>{day(when(x))}</time>
                  </p>
                ))}
              </section>
            ))}
            {!list.length && 'Chưa có tin đăng.'}
            <div>
              Lưu hành nội bộ　·　Tuần {week}/{year}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
