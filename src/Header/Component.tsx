import '@/ctct/portal.css'
import '@/ctct/identity.css'
import config from '@payload-config'
import { getPayload } from 'payload'
import { HeaderClient } from './Component.client'
import { portalLabel } from '@/ctct/portalLabel'

const topics = [
  'giao duc chinh tri',
  'tuyen truyen phap luat',
  'guong dien hinh',
  'hinh anh hoat dong',
]
function item(label: string, url: string) {
  return { link: { type: 'custom' as const, label, url } }
}

export async function Header() {
  const payload = await getPayload({ config })
  const data = await payload.findGlobal({ slug: 'header', depth: 1, overrideAccess: false })
  const items = data?.navItems ?? []
  const paths = items.map(({ link }) => {
    const ref = link.reference
    if (link.type === 'reference')
      return ref?.relationTo === 'pages' && ref.value && typeof ref.value === 'object'
        ? '/' + ref.value.slug
        : ''
    return link.url
  })
  const basic =
    items.length === 0 ||
    (items.length === 2 &&
      paths.includes('/posts') &&
      (paths.includes('/') || paths.includes('/home')))
  const hub = item('Đa phương tiện', '/da-phuong-tien')
  if (!basic)
    return (
      <HeaderClient
        data={
          paths.some((p) => p?.split('?')[0] === '/da-phuong-tien')
            ? data
            : { ...data, navItems: [...items, hub] }
        }
      />
    )
  const { docs } = await payload.find({
    collection: 'pages',
    depth: 0,
    draft: false,
    overrideAccess: false,
    pagination: false,
    where: { _status: { equals: 'published' } },
    select: { title: true, slug: true },
  })
  const navItems = [item('Trang chủ', '/'), item('Tin đơn vị', '/posts')]
  for (const topic of topics) {
    const target =
      docs.find((p) => p.slug === topic.replaceAll(' ', '-')) ??
      docs.find((p) => portalLabel(p.title) === topic)
    if (target?.slug) navItems.push(item(target.title, '/' + target.slug))
  }
  navItems.push(hub)
  return <HeaderClient data={{ ...data, navItems }} />
}
