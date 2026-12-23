'use client'
import { RadioLink } from '@/ctct/radio/RadioLink'
import { CMSLink } from '@/components/Link'
import type { Header } from '@/payload-types'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Search, X } from 'lucide-react'
import { useState } from 'react'

export function HeaderClient({ data }: { data: Header }) {
  const path = usePathname()
  const pathname = path === '/home' ? '/' : path
  const [open, toggle] = useState(false)
  return (
    <header className="ct-header">
      <div className="ct-wrap ct-top">
        <Link href="/" className="ct-brand" onClick={() => toggle(false)}>
          <i className="badge283" aria-hidden="true" />
          <span>
            <small>LỮ ĐOÀN PPK 283</small>
            <b>CÔNG TÁC CHÍNH TRỊ</b>
          </span>
        </Link>
        <RadioLink />
        <form className="ct-search" action="/search" method="get" role="search">
          <input
            type="search"
            name="q"
            maxLength={160}
            aria-label="Từ khóa"
            placeholder="Tìm kiếm bài viết…"
          />
          <button aria-label="Tìm kiếm" type="submit">
            <Search size={21} />
          </button>
        </form>
      </div>
      <nav aria-label="Điều hướng chính">
        <div className="ct-wrap">
          <button
            className="ct-toggle"
            type="button"
            aria-expanded={open}
            aria-controls="ct-menu"
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />} Chuyên mục
          </button>
          <div id="ct-menu" data-open={open} onClick={() => toggle(false)}>
            {data?.navItems?.length ? (
              data.navItems.map(({ link }, i) => {
                const target = link.reference?.value
                const href =
                  link.type === 'reference' && target && typeof target === 'object'
                    ? (link.reference?.relationTo === 'posts' ? '/posts/' : '/') + target.slug
                    : link.url
                const active =
                  pathname === (href === '/home' ? '/' : href) ||
                  (href === '/posts' && pathname.startsWith('/posts/'))
                return (
                  <CMSLink
                    key={i}
                    {...link}
                    label={
                      href === '/posts' &&
                      ['tin tức', 'posts'].includes((link.label || '').trim().toLowerCase())
                        ? 'Tin đơn vị'
                        : link.label
                    }
                    appearance="inline"
                    className={active ? 'ct-current' : ''}
                  />
                )
              })
            ) : (
              <>
                <Link href="/">Trang chủ</Link>
                <Link href="/posts">Tin đơn vị</Link>
              </>
            )}
            {!data?.navItems?.some(({ link }) => link.url === '/tai-lieu') && (
              <Link className={pathname === '/tai-lieu' ? 'ct-current' : ''} href="/tai-lieu">
                Kho tài liệu
              </Link>
            )}
            <Link href="/kiem-tra" className={pathname === '/kiem-tra' ? 'ct-current' : ''}>
              Kiểm tra
            </Link>
          </div>
        </div>
      </nav>
    </header>
  )
}
