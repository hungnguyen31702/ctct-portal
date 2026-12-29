'use client'
import { Curtain } from '@/open40/Curtain'
import { useCallback, useState, useEffect, type ReactNode } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import paths from './vn.json'
const routes = ['', '?tab=dong-thoi-gian', '?tab=ban-do', '?tab=tieu-doan-3', '?tab=kho']
const labels = [
  'Truyền thống vẻ vang',
  'Dòng thời gian',
  'Bản đồ QK4 & 283',
  'Tiểu đoàn 3',
  'Kho tư liệu',
]
const regions = ['Thanh Hóa', 'Nghệ An', 'Hà Tĩnh', 'Quảng Bình', 'Quảng Trị', 'Thừa Thiên – Huế']
const dots = [
  [209, 145],
  [188, 167],
  [212, 197],
  [232, 224],
  [254, 249],
  [269, 260],
]
const url = '/hanh-trinh-283'
type Entry = {
  id: string
  title: string
  date: string
  info: string
  source: string
  photos: { src: string; alt?: string | null }[]
  video?: string
}
const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('đ', 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
export function Journey({
  events,
  children,
  tab,
  deep,
}: {
  events: Entry[]
  children: ReactNode
  tab: string
  deep: boolean
}) {
  const params = useSearchParams()
  const active = Math.max(0, routes.indexOf('?tab=' + (params?.get('tab') || (!params ? tab : ''))))
  const [intro, show] = useState(false),
    [province, set] = useState(-1),
    [scale, zoom] = useState(1)
  const heritage = events.filter((x) =>
    /nguyen viet xuan|tieu doan 3/.test(fold(x.title + ' ' + x.info)),
  )
  const photo =
    events.find(
      (x) =>
        x.photos.length && /phao phong khong|chien si phong khong|phao thu/.test(fold(x.title)),
    )?.photos[0].src || '/heritage38/unit.jpg'
  const closeCurtain = useCallback(() => show(false), [])
  useEffect(() => {
    if (
      deep ||
      location.hash ||
      location.search ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    try {
      if (sessionStorage.getItem('283:chapter40')) return
      sessionStorage.setItem('283:chapter40', '1')
      show(true)
    } catch {
      return
    }
  }, [deep])
  useEffect(() => {
    if (active || deep) closeCurtain()
  }, [active, deep, closeCurtain])
  const [cx, cy] = province >= 0 ? dots[province] : scale > 1 ? [225, 200] : [310, 275]
  function fly(j: number) {
    set(j)
    zoom(j < 0 ? 2.9 : 4)
  }
  const related =
    province < 0
      ? heritage
      : events.filter((e) => fold(e.title + ' ' + e.info).includes(fold(regions[province])))
  function list(items: Entry[], grid = false) {
    return (
      <div className={grid ? 'shelf38' : 'line38'}>
        {items.map((x) => (
          <Link key={x.id} href={'/da-phuong-tien?xem=' + encodeURIComponent(x.id)}>
            {(grid || active === 1) && x.photos[0] && <img src={x.photos[0].src} alt="" />}
            <div>
              <small>
                {x.date.slice(0, 10).split('-').reverse().join('/')}　·　{x.video ? 'Phim' : 'Ảnh'}
              </small>
              <b>{x.title} ↗</b>
            </div>
          </Link>
        ))}
        {!items.length && <p>Chưa có tư liệu đã đăng cho mục này.</p>}
      </div>
    )
  }
  return (
    <div className="journey38">
      {intro && <Curtain close={closeCurtain} />}
      <nav className="tabs38">
        <i data-layout-id="tab283" style={{ transform: 'translateX(' + active * 100 + '%)' }} />
        {labels.map((label, j) => (
          <Link
            key={label}
            href={url + routes[j]}
            aria-current={j === active ? 'page' : undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return
              e.preventDefault()
              show(false)
              window.history.pushState(null, '', url + routes[j])
            }}
          >
            {label}
          </Link>
        ))}
      </nav>
      {!active ? (
        children
      ) : (
        <section className="wrap7 chapter38">
          <small>HÀNH TRÌNH 283　/　LỮ ĐOÀN PHÒNG KHÔNG 283</small>
          <h1>
            {active === 2
              ? 'Bản đồ di tích & trận địa lịch sử'
              : active === 3
                ? 'Tiểu đoàn 3 · Trận địa Nguyễn Viết Xuân'
                : labels[active]}
          </h1>
          {active === 1 && list([...events].reverse())}
          {active === 4 && (
            <>
              <Link href="/da-phuong-tien?kieu=luoi">Lọc theo năm, chủ đề, ảnh hoặc phim →</Link>
              {list(events, true)}
            </>
          )}
          {active === 3 && (
            <div className="duo38">
              <article>
                <small>DI SẢN TIỂU ĐOÀN 3　·　NGUYỄN VIẾT XUÂN</small>
                <h2>“Nhằm thẳng quân thù, bắn!”</h2>
                <p>
                  Ngày 18/11/1964, tại trận địa Cha Lo, Quảng Bình, Chính trị viên Đại đội 3 Nguyễn
                  Viết Xuân đã hô vang khẩu lệnh trở thành biểu tượng của tinh thần chiến đấu của bộ
                  đội phòng không.
                </p>
                <Link href={url + '?tab=ban-do'}>Xem địa bàn Quân khu 4 →</Link>
              </article>
              <article>
                <h2>Tư liệu liên quan</h2>
                {list(heritage)}
                <Link href="/tra-cuu?q=Nguyễn+Viết+Xuân">Tìm thêm trong tin bài và bản thu →</Link>
              </article>
            </div>
          )}
          {active === 2 && (
            <div className="duo38">
              <div className="atlas38">
                <svg viewBox="0 0 620 550" aria-label="Sơ đồ Việt Nam và sáu tỉnh Quân khu 4">
                  <g
                    style={{
                      transform:
                        'translate(310px,275px) scale(' +
                        scale +
                        ') translate(' +
                        -cx +
                        'px,' +
                        -cy +
                        'px)',
                      transition: 'transform .8s ease-in-out',
                    }}
                  >
                    {paths.map((d, j) => (
                      <path
                        key={j}
                        d={d}
                        fill={
                          j < 12 || j > 17
                            ? '#f8efda'
                            : j === province + 12 && province >= 0
                              ? '#822517'
                              : ['#a7462a', '#b95831', '#c96e37', '#b8582b', '#a0432c', '#c1873c'][
                                  j - 12
                                ]
                        }
                        stroke="#ac9065"
                        strokeWidth=".65"
                        vectorEffect="non-scaling-stroke"
                        onClick={() => {
                          if (j >= 12 && j < 18) fly(j - 12)
                        }}
                      />
                    ))}
                    {[
                      [335, 264, 'Hoàng Sa', 'Đà Nẵng'],
                      [373, 453, 'Trường Sa', 'Khánh Hòa'],
                    ].map(([x, y, name, city]) => (
                      <g key={name} transform={'translate(' + x + ' ' + y + ')'}>
                        <circle r="5" fill="#bd8739" stroke="white" />
                        <text x="12" fontSize="13">
                          Quần đảo {name}
                          <tspan x="12" dy="16">
                            ({city})
                          </tspan>
                        </text>
                      </g>
                    ))}
                    {dots.map(([x, y], j) => (
                      <g
                        key={j}
                        transform={'translate(' + x + ' ' + y + ') scale(' + 1 / scale + ')'}
                        style={{ cursor: 'pointer' }}
                        onClick={() => fly(j)}
                      >
                        <path
                          d={j === 5 && scale === 1 ? 'M-7 0L-55 14' : 'M-7 0H-55'}
                          stroke="#825425"
                        />
                        <text
                          x="-60"
                          y={j === 5 && scale === 1 ? 18 : 4}
                          textAnchor="end"
                          fontSize="14"
                          fontWeight="bold"
                          fill="#592d14"
                          stroke="#faf3e4"
                          strokeWidth="3"
                          paintOrder="stroke"
                        >
                          {regions[j]}
                        </text>
                        <circle
                          className={j === (province < 0 ? 3 : province) ? 'beat38' : ''}
                          r="8"
                          fill="#be7229"
                        />
                        <circle r="5" fill="#8c2f1e" stroke="#ffdf8c" strokeWidth="2" />
                      </g>
                    ))}
                    <g
                      transform={'translate(232 224) scale(' + 1 / scale + ')'}
                      onClick={() => fly(3)}
                      style={{ cursor: 'pointer' }}
                    >
                      <path d="M7 -2L34 -22H47" fill="none" stroke="#822517" />
                      <text x="51" y="-24" fontSize="13" fontWeight="bold" fill="#742417">
                        Tiểu đoàn 3
                        <tspan x="51" dy="16">
                          Trận địa Nguyễn Viết Xuân
                        </tspan>
                      </text>
                    </g>
                  </g>
                </svg>
                <div>
                  <button
                    onClick={() => {
                      set(-1)
                      zoom(1)
                    }}
                  >
                    Toàn Việt Nam
                  </button>
                  <button onClick={() => fly(-1)}>Phóng vào QK4</button>
                </div>
                <small>
                  ■　Quân khu 4　·　03/6/1957
                  <br />
                  Sơ đồ Natural Earth. Ghim đại diện tỉnh, quần đảo ký hiệu khái quát. Địa giới
                  không phục dựng theo năm 1957.
                </small>
              </div>
              <article>
                <small>ĐỊA BÀN LỊCH SỬ　·　QUÂN KHU 4　/　03.06.1957</small>
                <div key={province} style={{ animation: 'in38 .2s' }}>
                  <h2>{regions[province] || 'Tiểu đoàn 3 · Trận địa Nguyễn Viết Xuân'}</h2>
                  {related.find((e) => e.photos.length)?.photos[0]?.src ? (
                    <img
                      alt={related.find((e) => e.photos.length)?.title}
                      src={related.find((e) => e.photos.length)?.photos[0].src}
                    />
                  ) : (
                    <>
                      <img src={photo} alt="Hoạt động Lữ đoàn 283" />
                      <small>
                        {photo.startsWith('/heritage38')
                          ? 'Ảnh minh họa · Ngày hội văn hóa, Hải Hoàng, Báo Quân khu 4'
                          : 'Ảnh minh họa từ kho tư liệu'}
                      </small>
                    </>
                  )}
                </div>
                <div className="chips38">
                  {regions.map((r, j) => (
                    <button key={r} aria-pressed={j === province} onClick={() => fly(j)}>
                      {r}
                    </button>
                  ))}
                </div>
                {province < 0 ? (
                  <p>
                    Chọn một trong sáu tỉnh để phóng tới địa bàn và xem tư liệu có nhắc đến địa danh
                    đó.
                  </p>
                ) : (
                  list(related.slice(0, 2))
                )}
                <Link href={url + '?tab=tieu-doan-3'}>
                  Tiểu đoàn 3 · Trận địa Nguyễn Viết Xuân →
                </Link>
              </article>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
