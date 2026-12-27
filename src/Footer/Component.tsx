import { Dock } from '@/edition32/Dock'
import { getEpisodes } from '@/ctct/radio/episodes'
import config from '@payload-config'
import { getPayload } from 'payload'
import { CMSLink } from '@/components/Link'
export async function Footer() {
  const db = await getPayload({ config })
  const tracks = (await getEpisodes()).map(({ src, id, title, topics, images }) => ({
    src,
    id,
    title,
    topics,
    images,
  }))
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
    '/dan-van',
    '/diem-tin',
    '/thao-truong-so',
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
    <>
      <Dock tracks={tracks} />
      <footer className="foot32">
        <div className="wrap7">
          <div>
            <b>LỮ ĐOÀN PHÒNG KHÔNG 283</b>
            <p>Quân khu 4 · Công tác chính trị</p>
            {process.env.CT283_CONTACT && <p>{process.env.CT283_CONTACT}</p>}
          </div>
          <nav>
            {extras.map(({ link }, i) => (
              <CMSLink
                key={i}
                {...link}
                label={link.label === 'Tuyên truyền pháp luật' ? 'Phổ biến pháp luật' : link.label}
                appearance="inline"
              />
            ))}
            <a href="/hoc-tap">Học tập</a>
            <a href="/tra-cuu">Tra cứu</a>
          </nav>
          <div>
            <b>Lưu hành nội bộ · © {new Date().getFullYear()}</b>
            <p>Không đăng tải thông tin thuộc bí mật nhà nước.</p>
            <a href="#dau-trang">Lên đầu trang ↑</a>
          </div>
        </div>
      </footer>
    </>
  )
}
