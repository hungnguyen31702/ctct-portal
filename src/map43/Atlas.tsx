'use client'
import { useState, useLayoutEffect } from 'react'
import Link from 'next/link'
import {
  CalendarDays,
  Clock,
  Star,
  Landmark,
  Folder,
  Mic,
  Maximize,
  RotateCcw,
  RotateCw,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useRadio, fmt, Wave } from '@/radio33/Player'
import cover from '@/open40/cover.png'
import geo from './atlas.json'
import './atlas.css'
const voice = {
  id: 'tradition43',
  src: '/voice43/truyen-thong.mp3',
  title: 'Trận địa Nguyễn Viết Xuân (Tiểu đoàn 3)',
  topics: ['Truyền thống'],
}
const provinces = ['Thanh Hóa', 'Nghệ An', 'Hà Tĩnh', 'Quảng Bình', 'Quảng Trị', 'Thừa Thiên – Huế']
const sites = ['Trận địa Hàm Rồng', 'Bến Thủy', 'Ngã ba Đồng Lộc', 'Cha Lo', 'Vĩnh Linh', 'Phú Bài']
const notes = [
  'Cầu Hàm Rồng bắc qua sông Mã, một trọng điểm giao thông trong những năm chống chiến tranh phá hoại.',
  'Bến Thủy bên dòng sông Lam là đầu mối giao thông nối Nghệ An với Hà Tĩnh.',
  'Ngã ba Đồng Lộc gắn với sự hy sinh của mười nữ thanh niên xung phong ngày 24/7/1968.',
  'Tại trận địa Cha Lo ngày 18/11/1964, Chính trị viên Nguyễn Viết Xuân hô vang khẩu lệnh “Nhằm thẳng quân thù, bắn!”.',
  'Vĩnh Linh nằm ở phía bắc sông Bến Hải, gắn với di tích đôi bờ Hiền Lương.',
  'Phú Bài nằm ở phía nam thành phố Huế, trên tuyến giao thông Bắc – Nam.',
]
const dots = [
  [245, 127],
  [239, 151],
  [236, 167],
  [245, 191],
  [276, 204],
  [298, 225],
]
const labels = [
  [189, 120],
  [182, 151],
  [208, 181],
  [222, 209],
  [246, 237],
  [268, 265],
]
const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
export function TabIcon({ i }: { i: number }) {
  const Icon = [CalendarDays, Clock, Star, Landmark, Folder][i]
  return <Icon size={11} />
}
export function Atlas({ events }: { events: { id: string; title: string; info: string }[] }) {
  useLayoutEffect(() => {
    const size = () =>
      document.documentElement.style.setProperty(
        '--s43',
        String(
          innerWidth < 1050
            ? 1
            : Math.min(innerWidth / 1344, innerHeight / 756) < 0.78
              ? 0.78
              : Math.min(innerWidth / 1344, innerHeight / 756),
        ),
      )
    size()
    window.addEventListener('resize', size)
    return () => {
      window.removeEventListener('resize', size)
      document.documentElement.style.removeProperty('--s43')
    }
  }, [])
  const p = useRadio(),
    t = p.track || voice
  const [j, set] = useState(-1),
    [k, zoom] = useState(1),
    [xy, pos] = useState([245, 191])
  const [x, y] = j < 0 ? [252, 174] : dots[j]
  const cx = k === 1 ? 284 : x,
    cy = k === 1 ? 237 : y
  const select = (n: number) => {
    set(n)
    zoom(n < 0 ? 2.25 : 3)
  }
  const reset = () => {
    set(-1)
    zoom(1)
  }
  const listen = () =>
    p.track?.id === voice.id
      ? p.toggle()
      : p.start(voice, [voice, ...p.list.filter((a) => a.id !== voice.id)])
  const links =
    j < 0
      ? []
      : events.filter((a) => fold(a.title + ' ' + a.info).includes(fold(provinces[j]))).slice(0, 2)
  const dms = (n: number) =>
    Math.floor(n) + '°' + Math.floor((n * 60) % 60) + '′' + Math.floor((n * 3600) % 60) + '″'
  return (
    <div className="sheet43">
      <div className="crumb43">HÀNH TRÌNH 283　/　BẢN ĐỒ LỊCH SỬ &amp; TRUYỀN THỐNG</div>
      <h1>
        Bản đồ di tích &amp; Trận địa lịch sử <small>TƯ LIỆU SỐ HÓA</small>
      </h1>
      <div className="pair43">
        <div className="map43">
          <svg
            viewBox="0 0 568 474"
            aria-label="Bản đồ lịch sử Quân khu 4"
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              pos([
                cx + (((e.clientX - r.left) / r.width) * 568 - 284) / k,
                cy + (((e.clientY - r.top) / r.height) * 474 - 237) / k,
              ])
            }}
          >
            <g
              style={{
                transform:
                  'translate(284px,237px) scale(' + k + ') translate(' + -cx + 'px,' + -cy + 'px)',
                transition: 'transform .8s ease-in-out',
              }}
            >
              {geo.map((layer, i) =>
                layer.map((d, a) => (
                  <path
                    key={i + '-' + a}
                    d={d}
                    stroke={i ? '#988362' : '#c5beae'}
                    strokeWidth={i ? '.65' : '.45'}
                    vectorEffect="non-scaling-stroke"
                    fill={
                      !i
                        ? '#f7f5ea'
                        : a >= 12 && a <= 17
                          ? a === j + 12 && j >= 0
                            ? '#772318'
                            : ['#a13b2c', '#ad462e', '#b45a34', '#95362b', '#ab4934', '#bf8045'][
                                a - 12
                              ]
                          : '#f4ebd4'
                    }
                    onClick={() => {
                      if (i && a >= 12 && a <= 17) select(a - 12)
                    }}
                  />
                )),
              )}
              {[
                [425, 230],
                [477, 403],
              ].map(([a, b], i) => (
                <g key={i} transform={'translate(' + a + ' ' + b + ')'}>
                  {Array.from({ length: i ? 34 : 13 }, (_, z) => (
                    <ellipse
                      key={z}
                      cx={Math.round(Math.cos(z * 17) * z * 1.3)}
                      cy={Math.round(Math.sin(z * 13) * z)}
                      rx="1.4"
                      ry=".8"
                      fill="#f6dfae"
                      stroke="#ba985e"
                      strokeWidth=".5"
                    />
                  ))}
                  <text
                    x={i ? -6 : 43}
                    y={i ? 36 : -12}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="bold"
                  >
                    Quần đảo {i ? 'Trường Sa' : 'Hoàng Sa'}
                    <tspan fontWeight="normal" x={i ? -6 : 43} dy="11">
                      ({i ? 'Khánh Hòa' : 'Đà Nẵng'})
                    </tspan>
                  </text>
                </g>
              ))}
              {dots.map(([a, b], n) => {
                const focus = n === (j < 0 ? 3 : j),
                  dx = labels[n][0] - a,
                  dy = labels[n][1] - b
                return (
                  <g
                    key={n}
                    transform={'translate(' + a + ' ' + b + ') scale(' + 1 / k + ')'}
                    style={{ cursor: 'pointer' }}
                    onClick={() => select(n)}
                  >
                    <path d={'M0 0L' + dx + ' ' + dy} stroke="#9f7032" />
                    <text
                      x={dx - 4}
                      y={dy + 4}
                      textAnchor="end"
                      fontSize="11"
                      fontWeight="bold"
                      fill="#65401d"
                    >
                      {provinces[n]}
                    </text>
                    {focus && (
                      <>
                        <circle r="18" className="pulse43" fill="#ffcb65" stroke="#ffe4ab" />
                        <path d="M0 12Q-18 -9 0 -11Q18 -9 0 12" fill="#892815" stroke="#e2b66c" />
                      </>
                    )}
                    <circle
                      r={focus ? 3 : 4}
                      fill={focus ? '#fdd67c' : '#bd8842'}
                      stroke="#fff2c6"
                      strokeWidth="1.4"
                    />
                    <text
                      x={n === 3 ? 16 : 10}
                      y={n === 3 ? -3 : n === 4 ? 7 : n === 2 ? 3 : 2}
                      fontSize={n === 3 ? 9.8 : 8.6}
                      fontWeight={n === 3 ? 700 : 500}
                      fill={n === 3 ? '#62310e' : '#25221b'}
                    >
                      {n === 3 ? 'Tiểu đoàn 3' : sites[n]}
                      {n === 3 && (
                        <tspan x="16" dy="11">
                          Trận địa Nguyễn Viết Xuân
                        </tspan>
                      )}
                    </text>
                  </g>
                )
              })}
            </g>
          </svg>
          <div className="buttons43">
            <div>
              <button aria-pressed={k === 1} onClick={reset}>
                Toàn Việt Nam
              </button>{' '}
              <button aria-pressed={k > 1} onClick={() => select(-1)}>
                Phóng vào QK4
              </button>
            </div>
            <div>
              <button aria-label="Phóng to" onClick={() => zoom(Math.min(5, k + 0.5))}>
                +
              </button>
              <button aria-label="Thu nhỏ" onClick={() => zoom(Math.max(1, k - 0.5))}>
                −
              </button>
            </div>
            <button onClick={reset}>
              <Maximize size={10} /> Căn giữa
            </button>
          </div>
          <div className="legend43">
            <b /> Địa bàn QK4 (03/6/1957) · 6 tỉnh
            <br />
            <b /> Tỉnh thành khác
            <div style={{ width: 27 * k }}>
              <span>100 km</span>
            </div>
            {dms(23.5 - (xy[1] - 24) / 28.7)}N, {dms(102 + (xy[0] - 142) / 27.6)}E
          </div>
          <small title="Địa giới tham khảo, không phục dựng năm 1957. Ghim và quần đảo biểu diễn khái quát.">
            © Natural Earth | Bản đồ số Lữ đoàn 283
          </small>
        </div>
        <article className="file43">
          <div className="line43">★　ĐỊA BÀN LỊCH SỬ · QUÂN KHU 4 (03/6/1957)</div>
          <header key={j}>
            <h2>
              {j < 0 ? 'Trận địa Nguyễn Viết Xuân – Tiểu đoàn 3' : sites[j] + ' – ' + provinces[j]}
            </h2>
            <div>
              {j < 0
                ? 'ĐƠN VỊ ANH HÙNG LỰC LƯỢNG VŨ TRANG NHÂN DÂN'
                : 'ĐỊA DANH LỊCH SỬ · QUÂN KHU 4'}
            </div>
          </header>
          <img src={cover.src} alt="Minh họa chiến sĩ phòng không tại trận địa" />
          <small>
            Trận địa pháo phòng không chiến đấu bảo vệ bầu trời Quân khu 4 · Ảnh minh họa
          </small>
          <div className="chips43">
            {provinces.map((r, n) => (
              <button key={r} aria-pressed={j === n} onClick={() => select(n)}>
                {r}
              </button>
            ))}
          </div>
          <div key={'info' + j} className="text43">
            <p>
              {j < 0
                ? 'Địa bàn lịch sử của Quân khu 4 theo mốc 03/6/1957 gồm sáu tỉnh Thanh Hóa, Nghệ An, Hà Tĩnh, Quảng Bình, Quảng Trị và Thừa Thiên. Ngày 18/11/1964, tại trận địa Cha Lo, Quảng Bình, Anh hùng liệt sĩ Nguyễn Viết Xuân đã hô vang khẩu lệnh “Nhằm thẳng quân thù, bắn!”.'
                : notes[j]}
            </p>
            {links.map((a) => (
              <Link key={a.id} href={'/da-phuong-tien?xem=' + encodeURIComponent(a.id)}>
                {a.title} ↗
              </Link>
            ))}
          </div>
          <button className="talk43" onClick={listen}>
            <Mic size={11} />
            {p.track?.id === voice.id && p.playing ? 'Tạm dừng lời kể' : 'Nghe lời kể truyền thống'}
          </button>
          <footer>
            Mã hồ sơ: QK4-283-TĐ3 · Tư liệu nội bộ
            <Link
              href={
                j < 0 || j === 3
                  ? '/hanh-trinh-283?tab=tieu-doan-3'
                  : '/tra-cuu?q=' + encodeURIComponent(provinces[j])
              }
            >
              Mở hồ sơ chi tiết　→
            </Link>
          </footer>
        </article>
      </div>
      <div className="sound43">
        <span>
          {p.error || (p.playing ? 'ĐANG PHÁT' : p.track ? 'TẠM DỪNG' : 'TRUYỀN THANH')} ·{' '}
          {t.id === voice.id ? 'Truyền thanh truyền thống' : 'Truyền thanh 283'}
          <strong>
            {t.id === voice.id ? 'Lời kể tổng hợp · ' : ''}
            {t.title}
          </strong>
        </span>
        <div>
          {p.playing ? (
            <Wave active />
          ) : (
            <svg viewBox="0 0 120 20">
              {Array.from({ length: 60 }, (_, n) => {
                const h = 2 + Math.round(Math.abs(Math.sin(n * 0.39) * Math.cos(n * 4)) * 16)
                return <rect key={n} x={n * 2} y={10 - h / 2} width="1" height={h} fill="#ce9454" />
              })}
            </svg>
          )}
          <input
            type="range"
            aria-label="Tua"
            min="0"
            max={p.duration || (p.track && p.track.id !== voice.id ? 0 : 21.94)}
            value={p.time}
            onChange={(e) => p.seek(+e.target.value)}
          />
        </div>
        {fmt(p.time)}
        <button aria-label="Lùi 10 giây" onClick={() => p.seek(p.time - 10)}>
          <RotateCcw />
        </button>
        <button
          aria-label={p.playing ? 'Tạm dừng' : 'Phát'}
          onClick={() => (p.track ? p.toggle() : listen())}
        >
          {p.playing ? <Pause /> : <Play />}
        </button>
        <button aria-label="Tiến 10 giây" onClick={() => p.seek(p.time + 10)}>
          <RotateCw />
        </button>
        {fmt(p.duration || (p.track && p.track.id !== voice.id ? 0 : 21.94))}
        <label>
          <input type="checkbox" checked={p.chain} onChange={(e) => p.queue(e.target.checked)} />{' '}
          Phát liên tiếp
        </label>
        <label>
          <input type="checkbox" checked={p.stay} onChange={(e) => p.pin(e.target.checked)} /> Nghe
          khi chuyển trang
        </label>
        <button aria-label="Bật tắt tiếng" onClick={() => p.changeVolume(p.volume ? 0 : 0.85)}>
          {p.volume ? <Volume2 /> : <VolumeX />}
        </button>
      </div>
    </div>
  )
}
