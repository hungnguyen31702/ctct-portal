import { getPayload } from 'payload'
import config from '@payload-config'
import { newsWhere, sections, groups } from '@/ctct/sections'
import { words } from '@/ctct/portalLabel'
import { day8 } from '@/seven/feed8'
import { files } from '../da-phuong-tien/catalog'
import { News45 } from '@/pages45/News'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Tin đơn vị | Sổ tay số 283' }
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ muc?: string; trang?: string }>
}) {
  const { muc, trang } = await searchParams
  const db = await getPayload({ config }),
    { byKey } = await sections(db)
  const key = groups.find((g) => g[0] === muc && muc !== 'radio')
  const posts = await db.find({
    collection: 'posts',
    draft: false,
    overrideAccess: false,
    depth: 1,
    pagination: false,
    where: await newsWhere(db, key ? byKey[key[0]] : undefined),
    sort: ['-publishedAt', '-id'],
    select: {
      title: true,
      slug: true,
      heroImage: true,
      meta: true,
      content: true,
      categories: true,
      publishedAt: true,
      createdAt: true,
    },
  })
  return (
    <News45
      key={muc || 'all'}
      category={key?.[1]}
      page={Number(trang) || 1}
      rows={posts.docs.map((p) => {
        const text = words(p.content?.root),
          img = [p.heroImage, p.meta?.image, ...files(p.content?.root)].find(
            (x) => x && typeof x === 'object' && x.mimeType?.startsWith('image/'),
          )
        return {
          title: p.title,
          href: '/posts/' + p.slug,
          day: day8(p.publishedAt || p.createdAt),
          tags: p.categories?.flatMap((x) => (typeof x === 'object' ? [x.title] : [])) || [],
          src: typeof img === 'object' ? img?.url || '' : '',
          desc: (p.meta?.description || text).slice(0, 550),
          minutes: Math.max(1, Math.ceil(text.split(/\s+/).length / 220)),
        }
      })}
    />
  )
}
