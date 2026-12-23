import config from '@payload-config'
import { getPayload } from 'payload'
import { CMSLink } from '@/components/Link'
export async function Footer() {
  const db = await getPayload({ config })
  const [head, foot] = await Promise.all(
    (['header', 'footer'] as const).map((slug) =>
      db.findGlobal({ slug, depth: 1, overrideAccess: false }),
    ),
  )
  const seen = new Set([
    '/',
    '/home',
    '/posts',
    '/search',
    '/tra-cuu',
    '/tai-lieu',
    '/hoc-tap',
    '/kiem-tra',
    '/truyen-thanh',
    '/da-phuong-tien',
    '/admin',
    '/nghiep-vu',
  ])
  const extras = [...(head.navItems || []), ...(foot.navItems || [])].filter(({ link }) => {
    const ref = link.reference?.value
    const url =
      link.type === 'reference'
        ? ref && typeof ref === 'object'
          ? (link.reference?.relationTo === 'posts' ? '/posts/' : '/') + ref.slug
          : ''
        : link.url || ''
    if (!url || seen.has(url) || /payloadcms|^\/(admin|nghiep-vu)|^javascript:/i.test(url))
      return false
    seen.add(url)
    return true
  })
  return (
    <footer className="foot7">
      <div className="wrap7">
        <b>LỮ ĐOÀN PPK 283</b>
        <span>Công tác chính trị</span>
        <nav>
          {extras.map(({ link }, i) => (
            <CMSLink key={i} {...link} appearance="inline" />
          ))}
          <a href="/tra-cuu">Tra cứu</a>
        </nav>
      </div>
    </footer>
  )
}
