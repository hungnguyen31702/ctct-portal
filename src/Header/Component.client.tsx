'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import {
  Search,
  House,
  Radio,
  CalendarDays,
  Film,
  BookOpen,
  Newspaper,
  Target,
  MapPin,
  PenLine,
  X,
  Clock3,
  UserRound,
  Bell,
  Mail,
} from 'lucide-react'
import '@/edition32/ui.css'
import '@/mail36/mail.css'
import '@/new38/style.css'
import '@/home39/home.css'
import '@/gallery48/size.css'
import '@/search42/lookup.css'
const nav = [
  ['/', 'Trang chủ', House],
  ['/posts', 'Tin đơn vị', Newspaper],
  ['/diem-tin', 'Điểm tin tuần', CalendarDays],
  ['/tai-lieu', 'Tài liệu & văn bản', BookOpen],
  ['/truyen-thanh', 'Truyền thanh 283', Radio],
  ['/thao-truong-so', 'Thao trường số', Target],
  ['/dan-van', 'Dấu chân Bộ đội Cụ Hồ', MapPin],
  ['/kiem-tra', 'Kiểm tra nhận thức', PenLine],
  ['/hanh-trinh-283', 'Hành trình 283', Film],
] as const
export function HeaderClient({ day }: { day: string }) {
  const router = useRouter(),
    path = usePathname(),
    dialog = useRef<HTMLDialogElement>(null),
    [now, set] = useState<Date>(),
    [user, login] = useState('')
  const lookup = path.replace(/\/+$/, '') === '/tra-cuu'
  useEffect(() => {
    const tick = () => set(new Date())
    tick()
    const id = setInterval(tick, 15000)
    fetch('/api/users/me?depth=0', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => login(d.user?.name || (d.user ? 'Tài khoản' : '')))
      .catch(() => {})
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        dialog.current?.showModal()
        dialog.current?.querySelector('input')?.select()
      }
    }
    window.addEventListener('keydown', key)
    return () => {
      clearInterval(id)
      window.removeEventListener('keydown', key)
    }
  }, [])
  useEffect(() => {
    dialog.current?.close()
  }, [path])
  useEffect(() => {
    if (!['/', '/home', '/trang-chu'].includes(path)) return
    function onLink(e: MouseEvent) {
      const a = (e.target as Element).closest('a')
      if (
        a?.pathname === '/hanh-trinh-283' &&
        !a.search &&
        !a.hash &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.shiftKey &&
        a.origin === location.origin
      ) {
        try {
          sessionStorage.setItem('fromHome48', String(Date.now()))
        } catch {}
      }
    }
    document.addEventListener('click', onLink, true)
    return () => document.removeEventListener('click', onLink, true)
  }, [path])
  const opt = { timeZone: 'Asia/Ho_Chi_Minh' }
  return (
    <header className="mast32" id="dau-trang">
      <div className="unit32">
        <div className="wrap7">
          <b>LỮ ĐOÀN PHÒNG KHÔNG 283　·　QUÂN KHU 4</b>
          <span>
            <CalendarDays />
            {now
              ? now.toLocaleDateString('vi-VN', {
                  ...opt,
                  weekday: 'long',
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                })
              : day}
            <Clock3 />
            {now?.toLocaleTimeString('vi-VN', { ...opt, hour: '2-digit', minute: '2-digit' })}
            　|　Lưu hành nội bộ
          </span>
        </div>
      </div>
      <div className="wrap7 logo32">
        <Link href="/">
          <img src="/ctct.svg" alt="" />
          <div>
            <small>LỮ ĐOÀN PPK 283</small>
            <b>SỔ TAY SỐ 283</b>Thông tin và công tác chính trị nội bộ
          </div>
        </Link>
        {!lookup && (
          <button className="trigger32" onClick={() => dialog.current?.showModal()}>
            <Search />
            Tìm văn bản, tin bài, bản thu… <kbd>Ctrl K</kbd>
            <b>Tìm kiếm</b>
          </button>
        )}
        <div>
          <Link href="/hom-thu-gop-y" className="mail36link">
            <Mail /> Hòm thư hỏi – đáp
          </Link>
          <Link href={user ? '/admin/account' : '/admin/login'}>
            <UserRound />
            {user || 'Đăng nhập'}
          </Link>
          <Link href="/diem-tin" title="Xem điểm tin tuần" aria-label="Xem điểm tin tuần">
            <Bell />
          </Link>
        </div>
      </div>
      <nav aria-label="Điều hướng chính">
        <div className="wrap7">
          {nav.map(([url, title, Icon]) => (
            <Link
              prefetch={false}
              href={url}
              key={url}
              aria-current={
                lookup
                  ? undefined
                  : (url === '/hanh-trinh-283' && path === '/da-phuong-tien') ||
                      path === url ||
                      path.startsWith(url + '/') ||
                      (url === '/' && path === '/home')
                    ? 'page'
                    : undefined
              }
            >
              <Icon />
              {title}
            </Link>
          ))}
        </div>
      </nav>
      <dialog ref={dialog} aria-label="Tìm kiếm toàn hệ thống">
        <button onClick={() => dialog.current?.close()} aria-label="Đóng">
          <X />
        </button>
        <h2>Tra cứu toàn hệ thống</h2>
        <form
          action="/tra-cuu"
          onSubmit={(e) => {
            e.preventDefault()
            const q = new FormData(e.currentTarget).get('q')
            dialog.current?.close()
            router.push('/tra-cuu?q=' + encodeURIComponent(String(q)))
          }}
        >
          <input
            autoFocus
            required
            name="q"
            placeholder="Từ khóa hoặc số hiệu…"
            aria-label="Nội dung cần tìm"
            maxLength={150}
          />
          <button>Tìm kiếm</button>
        </form>
        <Link href="/tai-lieu" onClick={() => dialog.current?.close()}>
          Lọc văn bản theo thời gian và chủ đề →
        </Link>
      </dialog>
    </header>
  )
}
