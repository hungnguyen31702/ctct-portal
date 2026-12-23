import { getCachedGlobal } from '@/utilities/getGlobals'
import Link from 'next/link'
import { CMSLink } from '@/components/Link'

export async function Footer() {
  const footer = await getCachedGlobal('footer', 1)()
  const items = footer?.navItems ?? []
  const demo = [
    '/admin',
    'https://github.com/payloadcms/payload/tree/3.x/templates/website',
    'https://payloadcms.com/',
  ]
  const standard =
    !items.length ||
    (items.length === demo.length &&
      items.every(
        ({ link }, i) =>
          link.type === 'custom' &&
          link.url === demo[i] &&
          link.label === ['Admin', 'Source Code', 'Payload'][i],
      ))
  return (
    <footer className="ct-foot">
      <div className="ct-wrap">
        <Link href="/">Lữ đoàn PPK 283 · Công tác chính trị</Link>
        <nav aria-label="Chân trang">
          {standard ? (
            <>
              <Link href="/posts">Tin đơn vị</Link>
              <Link href="/search">Tra cứu</Link>
            </>
          ) : (
            items.map(({ link }, i) => <CMSLink key={i} {...link} appearance="inline" />)
          )}
          <Link href="/nghiep-vu">Bàn biên tập</Link>
        </nav>
      </div>
      <div className="ct-wrap" style={{ fontSize: 12, padding: '0 0 16px', opacity: 0.84 }}>
        <span>
          Ảnh nền ·{' '}
          <a href="https://commons.wikimedia.org/wiki/File:L%C4%83ng_B%C3%A1c_-_NKS.jpg">
            Lăng Bác — NKSTTSSHNVN
          </a>{' '}
          · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · Đã thu nhỏ
          và phủ màu
        </span>
      </div>
    </footer>
  )
}
