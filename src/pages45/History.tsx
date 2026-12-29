'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Medal, ScrollText, Users, MapPin } from 'lucide-react'
import { Radio45, Scale45 } from './Radio'
import art from './strip.png'
import './history.css'
type Event45 = { id: string; date: string; title: string; info: string; photos: { src: string }[] }
const chapters = ['1957 – 1964', '1965 – 1975', '1976 – 2015', '2016 – Nay']
const topics = [
  'Thành lập & Xây dựng lực lượng',
  'Kháng chiến & Hào khí phòng không',
  'Huấn luyện & Sẵn sàng chiến đấu',
  'Chính quy, Tinh nhuệ, Số hóa',
]
const rom = ['I', 'II', 'III', 'IV']
const entries = [
  ['1957', 'Địa bàn Quân khu 4', 'Mốc 03/6/1957 trong bản đồ lịch sử sáu tỉnh Bắc Trung Bộ.'],
  [
    '1964',
    'Trận địa Cha Lo',
    'Ngày 18/11/1964, Nguyễn Viết Xuân hô vang khẩu lệnh tại trận địa Cha Lo, Quảng Bình.',
  ],
  [
    '1965',
    'Bảo vệ bầu trời miền Bắc',
    'Bộ đội phòng không cùng nhân dân bảo vệ những tuyến giao thông huyết mạch.',
  ],
  [
    '1965',
    'Tiểu đoàn 3 & Trận địa Nguyễn Viết Xuân',
    'Tiếp nối tinh thần chiến đấu của người chiến sĩ phòng không tại Cha Lo năm 1964.',
  ],
  [
    '1968',
    'Bảo vệ các huyết mạch giao thông và trọng điểm',
    'Ngã ba Đồng Lộc, Hà Tĩnh là một trọng điểm trên tuyến chi viện vào miền Nam.',
  ],
  [
    '1972',
    'Chiến dịch phòng không cuối năm',
    'Tháng 12/1972, quân và dân miền Bắc chiến đấu bảo vệ Hà Nội, Hải Phòng và các địa phương.',
  ],
  ['1976', 'Đất nước thống nhất', 'Nhiệm vụ huấn luyện và bảo vệ bầu trời trong thời bình.'],
  ['2016', 'Gìn giữ truyền thống', 'Kết nối các thế hệ qua ảnh, phim và lời kể của người lính.'],
]
function photo(i: number, src?: string) {
  return {
    backgroundImage: 'url("' + (src || art.src) + '")',
    backgroundSize: src ? 'cover' : 'var(--crop45,100% 300%)',
    backgroundPosition: src ? 'center' : 'center ' + (i % 3) * 50 + '%',
  }
}
const url = '/hanh-trinh-283?tab='
export function History45({
  unit,
  events,
  heritage,
}: {
  unit: boolean
  events: Event45[]
  heritage: Event45[]
}) {
  const [ch, chapter] = useState(1),
    [idx, select] = useState(1),
    [slide, choose] = useState(0)
  const rows = [
    ...entries.map(([year, title, info], i) => ({
      year,
      title,
      info,
      img: '',
      href: '',
      i: [2, 0, 1, 0, 2, 0, 1, 2][i],
    })),
    ...events.map((e, i) => ({
      year: e.date.slice(0, 4),
      title: e.title,
      info: e.info,
      img: e.photos[0]?.src || '',
      href: '/da-phuong-tien?xem=' + encodeURIComponent(e.id),
      i,
    })),
  ]
    .filter(({ year }) => (+year < 1965 ? 0 : +year < 1976 ? 1 : +year < 2016 ? 2 : 3) === ch)
    .sort((a, b) => a.year.localeCompare(b.year))
  const r = rows[idx] || rows[0],
    NV = unit || r.title.includes('Nguyễn Viết Xuân') || r.title.includes('Cha Lo')
  const gallery = [
    ...[
      'Chiến đấu bảo vệ trận địa',
      'Trao tặng huân chương',
      'Bia ghi công & Di tích trận địa',
    ].map((title, i) => ({ title, i, src: '' })),
    ...heritage.flatMap((h) => h.photos.map((p) => ({ title: h.title, i: 0, src: p.src }))),
  ]
  const current = gallery[slide]
  const actions = (
    <div className="act45">
      <Radio45 />
      <Link href={url + 'ban-do'}>
        <MapPin size={11} /> Xem trên bản đồ QK4 →
      </Link>
    </div>
  )
  const quote = (
    <blockquote>
      “Nhằm thẳng quân thù, bắn!”
      <small>— Anh hùng liệt sĩ Nguyễn Viết Xuân, Chính trị viên Đại đội 3</small>
    </blockquote>
  )
  return (
    <div className="hist45">
      <Scale45 />
      <div className="sheet43">
        <div className="crumb43">
          HÀNH TRÌNH 283 / {unit ? 'ĐƠN VỊ TRỰC THUỘC' : 'BIÊN NIÊN TRUYỀN THỐNG'}
        </div>
        <h1>
          {unit ? 'Tiểu đoàn 3 & Trận địa Nguyễn Viết Xuân' : 'Dòng thời gian lịch sử'}
          <small>{unit ? '♛　ĐƠN VỊ ANH HÙNG LLVTND' : 'GOM THEO CHƯƠNG · BỎ LẶP NĂM'}</small>
        </h1>
        {unit ? (
          <>
            <div className="unit45">
              <div className="gallery45">
                <div role="img" aria-label={current.title} style={photo(current.i, current.src)} />
                <em>{current.src ? current.title : 'Ảnh minh họa bằng AI · ' + current.title}</em>
                <section>
                  {gallery.map((g, i) => (
                    <button
                      key={i}
                      aria-pressed={slide === i}
                      onClick={() => choose(i)}
                      style={photo(g.i, g.src)}
                    >
                      <span>{g.title}</span>
                    </button>
                  ))}
                </section>
              </div>
              <article className="file43">
                <div className="line43">★　DI SẢN LỮ ĐOÀN 283 · QUÂN KHU 4</div>
                <h2>Trận địa Nguyễn Viết Xuân — Tiểu đoàn 3</h2>
                <div>Đơn vị Anh hùng Lực lượng vũ trang nhân dân</div>
                <hr />
                <p>
                  Tiểu đoàn 3 gắn với tên tuổi Anh hùng liệt sĩ Nguyễn Viết Xuân và khẩu lệnh “Nhằm
                  thẳng quân thù, bắn!”.
                </p>
                <p>
                  Ngày 18/11/1964, tại trận địa Cha Lo, Quảng Bình, Chính trị viên Đại đội 3 Nguyễn
                  Viết Xuân bị thương nặng nhưng vẫn động viên đồng đội tiếp tục chiến đấu. Khẩu
                  lệnh của anh đã trở thành biểu tượng của ý chí bảo vệ bầu trời Tổ quốc.
                </p>
                {quote}
                {actions}
                <footer>Hồ sơ truyền thống Lữ đoàn 283　·　Mã tư liệu: QK4-283-TĐ3</footer>
              </article>
            </div>
            <div className="cards45">
              {[Medal, ScrollText, Users].map((Icon, i) => (
                <Link
                  key={i}
                  href={
                    [
                      url + 'dong-thoi-gian',
                      '/tra-cuu?q=Nguy%E1%BB%85n+Vi%E1%BA%BFt+Xu%C3%A2n',
                      '/kiem-tra',
                    ][i]
                  }
                >
                  <Icon />
                  <div>
                    <b>
                      {
                        ['Dấu ấn truyền thống', 'Tư liệu & Hiện vật số hóa', 'Giáo dục thế hệ trẻ'][
                          i
                        ]
                      }
                    </b>
                    {
                      [
                        'Lịch sử chiến đấu bảo vệ bầu trời Quân khu 4 và truyền thống Tiểu đoàn 3.',
                        'Tra cứu hình ảnh, văn bản và bản thu về Nguyễn Viết Xuân.',
                        'Tìm hiểu truyền thống và ôn tập kiến thức dành cho chiến sĩ trẻ.',
                      ][i]
                    }
                    <strong>Khám phá →</strong>
                  </div>
                </Link>
              ))}
            </div>
            {heritage.map((h) => (
              <Link key={h.id} href={'/da-phuong-tien?xem=' + encodeURIComponent(h.id)}>
                {h.title} ↗　
              </Link>
            ))}
          </>
        ) : (
          <>
            <div className="rail45">
              {chapters.map((c, i) => (
                <button
                  key={c}
                  aria-pressed={ch === i}
                  onClick={() => {
                    chapter(i)
                    select(i === 1 ? 1 : 0)
                  }}
                >
                  <b>
                    Chương {rom[i]} · {c}
                  </b>
                  {ch === i && <small>ĐANG XEM</small>}
                  <div>{topics[i]}</div>
                  <span>
                    {Array.from({ length: i < 2 ? 1 : 3 }, (_, n) => (
                      <i key={n} />
                    ))}
                  </span>
                  <em>
                    {ch === i
                      ? r.title
                      : [
                          '03/6/1957 · Địa bàn QK4',
                          'Tiểu đoàn 3',
                          '',
                          'Chuyển đổi số · Lưu trữ nội bộ',
                        ][i]}
                  </em>
                </button>
              ))}
            </div>
            <div className="pair43">
              <section className="file43">
                <div className="line43">
                  ★　CHƯƠNG {rom[ch]} · {chapters[ch]} · {topics[ch].toUpperCase()}
                </div>
                <div className="events45" key={ch}>
                  {rows.map((e, i) => (
                    <button key={i} aria-pressed={i === idx} onClick={() => select(i)}>
                      <strong>
                        {e.title.includes('Nguyễn Viết Xuân')
                          ? 'Hồi ức'
                          : rows[i - 1]?.year === e.year
                            ? ''
                            : 'Năm ' + e.year}
                      </strong>
                      <i style={photo(e.i, e.img)} />
                      <div>
                        <b>{e.title}</b>
                        <span>{e.info}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
              <article className="file43" key={idx + '-' + ch}>
                <div className="line43">★　DẤU ẤN TIÊU BIỂU · CHƯƠNG {rom[ch]}</div>
                <h2>{r.title}</h2>
                {NV ? 'Đơn vị Anh hùng Lực lượng vũ trang nhân dân' : 'Năm ' + r.year}
                <div className="detail45" style={photo(r.i, r.img)} />
                <small>
                  {r.img
                    ? 'Kho tư liệu Hành trình 283'
                    : 'Minh họa bằng AI · ' + gallery[r.i % 3].title}
                </small>
                {NV && quote}
                <p>{r.info}</p>
                {r.href && <Link href={r.href}>Mở tư liệu gốc ↗</Link>}
                {actions}
                <small>Mã tư liệu: QK4-283 · Chương {rom[ch]}</small>
              </article>
            </div>
          </>
        )}
      </div>
      <Radio45 bar />
    </div>
  )
}
