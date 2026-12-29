'use client'
import { useState, useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  Home,
  FileText,
  Newspaper,
  Volume2,
  Map,
  Flower2,
  Hammer,
  Mail,
  Users,
  History,
  Search,
  Bell,
  User,
  ArrowLeft,
  Settings,
  ClipboardList,
} from 'lucide-react'
import { Player } from '@/radio33/Player'
import { HomeBar } from '@/home39/Bar'
import type { overview } from './data'
import { backup47 } from './save'
import './admin.css'
const desk = '/admin/kiem-duyet',
  box = desk + '?ban=hop-thu',
  maps = desk + '?ban=283',
  log = '/admin/collections/nhat-ky-duyet'
const links = [
  ['Tổng quan', '/admin', Home],
  ['Tin bài & Điểm tin', '/admin/collections/posts', Newspaper],
  ['Tài liệu & Văn bản', '/admin/collections/van-ban', FileText],
  ['Truyền thanh 283', '/admin/collections/media', Volume2],
  ['Hành trình 283', '/hanh-trinh-283', Map],
  ['Dấu chân Dân vận', maps, Flower2],
  ['Thao trường & Kiểm tra', maps, Hammer],
  ['Hòm thư hỏi – đáp', box, Mail],
  ['Phân quyền tài khoản', '/admin/collections/users', Users],
  ['Sao lưu & Nhật ký', '#settings47', History],
] as const
const date = (n: string | number, time = false) =>
  new Date(n).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Asia/Ho_Chi_Minh',
    ...(time ? { hour: '2-digit', minute: '2-digit' } : {}),
  })
const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('đ', 'd')
export default function Studio({
  data: d,
  children,
}: {
  data: NonNullable<Awaited<ReturnType<typeof overview>>>
  children: ReactNode
}) {
  const [mounted, mount] = useState(false),
    [native, show] = useState(false),
    [samples, toggle] = useState(false),
    [tab, filter] = useState('Tất cả'),
    [q, search] = useState(''),
    [all, expand] = useState(false),
    [backup, save] = useState(d.backup),
    [busy, wait] = useState(false),
    [msg, say] = useState(''),
    [now, tick] = useState(Date.now)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    mount(true)
    toggle(localStorage.getItem('studio47') === 'on')
    const id = setInterval(() => tick(Date.now()), 30000)
    function key(e: KeyboardEvent) {
      if (!input.current) return
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        e.stopPropagation()
        input.current.focus()
      }
      if (e.key === 'Escape') search('')
    }
    window.addEventListener('keydown', key, true)
    return () => {
      clearInterval(id)
      window.removeEventListener('keydown', key, true)
    }
  }, [])
  if (!mounted) return null
  if (native)
    return (
      <>
        <button type="button" className="back47" onClick={() => show(false)}>
          ← Tổng quan điều hành
        </button>
        {children}
      </>
    )
  const rows = d.rows.filter((x) => samples || !x.sample),
    pending = rows.filter((x) => x.status.startsWith('Chờ')),
    late = rows.filter((x) => x.status === 'Quá hạn'),
    mail = rows.filter((x) => x.type === 'Hòm thư')
  function change() {
    localStorage.setItem('studio47', samples ? 'off' : 'on')
    toggle(!samples)
  }
  function select(name: string) {
    filter(name)
    expand(false)
    document.getElementById('queue47')?.scrollIntoView({ block: 'nearest' })
  }
  const result =
    tab === 'Tất cả' ? rows : tab === 'Cần duyệt' ? pending : rows.filter((x) => x.type === tab)
  const hits = [
    ...rows,
    ...d.index,
    ...links.filter((_, i) => d.admin || i !== 8).map(([title, href]) => ({ title, href })),
  ]
    .filter((x) => fold(x.title).includes(fold(q.trim())))
    .slice(0, 10)
  async function copy() {
    wait(true)
    say('')
    try {
      save(await backup47())
      say('Đã lưu bản JSON nội bộ.')
    } catch {
      say('Không lưu được bản sao.')
    } finally {
      wait(false)
    }
  }
  return createPortal(
    <div className="admin47">
      <aside>
        <a className="brand47" href="/admin">
          <img src="/ctct.svg" alt="" width="46" />
          <div>
            <b>SỔ TAY SỐ 283</b>
            <small>LỮ ĐOÀN PHÒNG KHÔNG 283</small>
            <em>★ QUẢN TRỊ NỘI BỘ</em>
          </div>
        </a>
        <nav>
          {links.map(([name, url, Icon], i) =>
            !d.admin && i === 8 ? null : (
              <a href={url} key={name}>
                <Icon />
                {name}
              </a>
            ),
          )}
        </nav>
        <footer>
          <button onClick={() => show(true)}>
            <Settings />
            Bàn làm việc Payload
          </button>
          <a href="/">
            <ArrowLeft />
            Về cổng chính
          </a>
        </footer>
      </aside>
      <div className="work47">
        <header>
          <span>
            Quản trị　/　<b>Tổng quan hệ thống</b>
          </span>
          <div className="find47">
            <Search />
            <input
              ref={input}
              placeholder="Tìm bài viết, hồ sơ, tài khoản…"
              value={q}
              onChange={(e) => search(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && hits[0]) location.href = hits[0].href
              }}
            />
            <kbd>Ctrl + K</kbd>
            {q.trim() && (
              <section>
                {hits.map((x, i) => (
                  <a key={i} href={x.href} onClick={() => search('')}>
                    {x.title}
                  </a>
                ))}
                {!hits.length && 'Không tìm thấy kết quả'}
              </section>
            )}
          </div>
          <button className="gold47" onClick={change}>
            Chế độ DEMO: {samples ? 'BẬT' : 'TẮT'} <Settings />
          </button>
          <button className="btn47" aria-label="Thông báo" onClick={() => select('Tất cả')}>
            <Bell />
            {rows.length > 0 && <sup>{rows.length}</sup>}
          </button>
          <a className="btn47" href="/admin/account">
            {d.name} · {d.admin ? 'Admin' : 'Kiểm duyệt'} <User />
          </a>
        </header>
        <main>
          <h1>Tổng quan điều hành & Kiểm duyệt</h1>
          <p>
            {new Date(now).toLocaleDateString('vi-VN', {
              weekday: 'long',
              timeZone: 'Asia/Ho_Chi_Minh',
            })}
            , {date(now, true)}　 |　 Lưu hành nội bộ
          </p>
          <div className="kpis47">
            {[
              [
                'Chờ duyệt đăng',
                pending.length,
                pending.length ? 'Tin bài, bản thu và hồ sơ' : 'Đã xử lý hết hàng đợi',
                'Xem hàng đợi',
                'Cần duyệt',
              ],
              [
                'Dân vận quá hạn',
                late.length,
                samples
                  ? 'Gồm ' + late.filter((x) => x.sample).length + ' hồ sơ mẫu'
                  : 'Mốc kiểm chứng 3, 6, 12 tháng',
                'Kiểm chứng',
                'Dân vận',
              ],
              [
                'Hòm thư chưa trả lời',
                d.mail ? mail.length : '—',
                d.mail ? 'Thư mới và đang xử lý' : 'Chưa kết nối',
                'Trả lời',
                box,
              ],
              [
                'Sao lưu nội dung',
                backup ? 'Đã lưu' : '—',
                backup
                  ? 'Gần nhất ' + date(backup, true)
                  : d.admin
                    ? 'Chưa có bản sao nội dung'
                    : 'Dành cho quản trị viên',
                'Cấu hình',
                '#settings47',
              ],
            ].map(([title, n, info, cta, url]) => (
              <section key={title}>
                <b>{title}</b>
                <strong>{n || '—'}</strong>
                <p>{info}</p>
                {String(url).match(/^[#/]/) ? (
                  <a className="btn47" href={String(url)}>
                    {cta} →
                  </a>
                ) : (
                  <button className="btn47" onClick={() => select(String(url))}>
                    {cta} →
                  </button>
                )}
              </section>
            ))}
          </div>
          <div className="lower47">
            <section id="queue47">
              <h2>Hàng đợi kiểm duyệt & cần xử lý</h2>
              <p>
                {samples
                  ? 'Các hồ sơ có nhãn Mẫu chỉ dùng để minh họa.'
                  : 'Tổng hợp tin bài, bản thu, hồ sơ và thư cần xử lý.'}
              </p>
              <div className="tabs47">
                {[
                  'Tất cả',
                  ...new Set(['Tin bài', 'Dân vận', 'Hòm thư', ...rows.map((x) => x.type)]),
                  ...(tab === 'Cần duyệt' ? [tab] : []),
                ].map((t) => (
                  <button key={t} aria-pressed={t === tab} onClick={() => select(t)}>
                    {t} (
                    {t === 'Tất cả'
                      ? rows.length
                      : t === 'Cần duyệt'
                        ? pending.length
                        : rows.filter((x) => x.type === t).length}
                    )
                  </button>
                ))}
              </div>
              {result.slice(0, all ? undefined : 5).map((x, i) => (
                <a className="row47" key={i} href={x.href}>
                  <time>{x.date ? date(x.date) : '—'}</time>
                  <em data-kind={x.type}>{x.type}</em>
                  <span title={x.title}>
                    {x.sample ? 'Mẫu · ' : ''}
                    {x.title}
                  </span>
                  <i data-late={x.status === 'Quá hạn'}>{x.status}</i>
                  <b className="btn47">
                    {x.type === 'Hòm thư'
                      ? 'Trả lời'
                      : x.status === 'Quá hạn'
                        ? 'Kiểm chứng'
                        : x.sample
                          ? 'Xem'
                          : 'Duyệt'}{' '}
                    →
                  </b>
                </a>
              ))}
              {!result.length && (
                <p className="empty47">Không có công việc cần xử lý trong mục này.</p>
              )}
              <button
                className="more47"
                onClick={() => (result.length > 5 ? expand(!all) : location.assign(desk))}
              >
                {result.length > 5
                  ? all
                    ? 'Thu gọn'
                    : 'Xem tất cả ' + result.length + ' đầu việc'
                  : 'Mở kiểm duyệt'}{' '}
                →
              </button>
            </section>
            <div>
              <section className="health47">
                <h2>Sức khỏe dữ liệu & phân hệ</h2>
                {[
                  [
                    'Hành trình 283 · Tiểu đoàn 3',
                    d.history + ' mục liên quan',
                    '/hanh-trinh-283?tab=tieu-doan-3',
                  ],
                  [
                    'Bản đồ offline QK4',
                    d.atlas ? 'Có dữ liệu' : 'Thiếu dữ liệu',
                    '/hanh-trinh-283?tab=ban-do',
                  ],
                  ['Tài liệu & văn bản', d.docs + ' văn bản', '/tai-lieu'],
                  ['Tra cứu quản trị', d.index.length + ' mục', '/tra-cuu'],
                ].map(([label, value, url]) => (
                  <a key={label} href={url}>
                    {label}
                    <span>● {value}</span>
                  </a>
                ))}
              </section>
              <section id="settings47">
                <h2>Sao lưu & cấu hình nhanh</h2>
                <button role="switch" aria-checked={samples} onClick={change}>
                  Hiển thị hồ sơ mẫu trên bảng này
                </button>
                <button role="switch" disabled aria-checked="true">
                  Kiểm duyệt trước khi đăng Hòm thư
                </button>
                <p role="status">
                  {msg ||
                    (backup
                      ? 'Bản sao gần nhất ' + date(backup, true)
                      : 'JSON nội dung, không gồm tệp gốc và tài khoản.')}
                </p>
                {d.admin && (
                  <button className="btn47 save47" disabled={busy} onClick={copy}>
                    {busy ? 'Đang lưu…' : 'Tạo bản sao lưu ngay'} <ClipboardList />
                  </button>
                )}{' '}
                <a className="btn47" href={log}>
                  Xem nhật ký <History />
                </a>
              </section>
            </div>
          </div>
        </main>
        {d.tracks.length > 0 ? (
          <Player>
            <HomeBar tracks={d.tracks} />
          </Player>
        ) : (
          <a href="/truyen-thanh" className="bar39">
            Truyền thanh 283　·　Mở kho bản thu →
          </a>
        )}
      </div>
    </div>,
    document.body,
  )
}
