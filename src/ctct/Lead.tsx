import { newsWhere } from '@/ctct/sections'
import { getPayload } from 'payload'
import config from '@payload-config'
import { focus } from './focus'
import type { Page, ArchiveBlock } from '@/payload-types'
import { Media } from '@/components/Media'
import { CMSLink } from '@/components/Link'
import RichText from '@/components/RichText'
import Link from 'next/link'
import { Slides } from './Slides'

export async function Lead({
  hero,
  selected,
}: {
  hero: Page['hero']
  selected?: ArchiveBlock['selectedDocs']
}) {
  const payload = await getPayload({ config })
  const ids = Array.from(
    new Set(
      (selected ?? []).flatMap(({ value }) =>
        value ? [typeof value === 'object' ? value.id : value] : [],
      ),
    ),
  ).slice(0, 3)
  const fields = {
    title: true,
    slug: true,
    meta: true,
    heroImage: true,
    categories: true,
    publishedAt: true,
  } as const
  const pins = ids.length
    ? (
        await payload.find({
          collection: 'posts',
          overrideAccess: false,
          draft: false,
          depth: 1,
          limit: 3,
          where: { _status: { equals: 'published' }, id: { in: ids } },
          select: fields,
        })
      ).docs
    : []
  const curated = ids.flatMap((id) => pins.filter((p) => p.id === id))
  const { docs } = await payload.find({
    collection: 'posts',
    limit: 7,
    depth: 1,
    draft: false,
    overrideAccess: false,
    where: await newsWhere(payload),
    sort: ['-publishedAt', '-createdAt'],
    select: fields,
  })
  const count = Math.min(3, Math.max(1, docs.length - 4))
  const feature = curated.length ? curated : docs.slice(0, count)
  const latest = docs.filter((p) => !feature.some((top) => top.id === p.id)).slice(0, 4)
  const banner = hero?.type !== 'none' && !!hero
  if (!feature.length && !banner) return null
  return (
    <div className={'ct-wrap ct-lead' + (latest.length ? '' : ' ct-solo')}>
      <Slides>
        <Link href="/tai-lieu" className="ct-feature library61">
          <div className="ct-caption">
            <span>Kho tư liệu · Lữ đoàn 283</span>
            <h2>Tra cứu văn bản và tài liệu học tập</h2>
            <p>Tìm theo số hiệu, chủ đề hoặc nội dung trong tệp PDF và DOCX →</p>
          </div>
        </Link>
        {feature.map((p) => {
          const image = p.heroImage || p.meta?.image
          return (
            <Link key={p.id} href={'/posts/' + p.slug} className="ct-feature" style={focus(image)}>
              {image && typeof image === 'object' && (
                <Media resource={image} priority fill size="(max-width: 900px) 100vw, 760px" />
              )}
              <div className="ct-caption">
                <span>Tin nổi bật</span>
                <h2>{p.title}</h2>
              </div>
            </Link>
          )
        })}
        {banner && (
          <div className="ct-feature" style={focus(hero.media)}>
            {hero.media &&
              typeof hero.media === 'object' &&
              ['highImpact', 'mediumImpact'].includes(hero.type) && (
                <Media resource={hero.media} fill size="(max-width: 900px) 100vw, 760px" />
              )}
            <div className="ct-caption">
              {hero.richText && <RichText data={hero.richText} enableGutter={false} />}
              <div className="ct-links">
                {hero.links?.map(({ link }, i) => (
                  <CMSLink key={i} {...link} />
                ))}
              </div>
            </div>
          </div>
        )}
      </Slides>
      {!!latest.length && (
        <aside className="ct-news">
          <div>
            <h2>Tin mới</h2>
            <Link href="/posts?muc=tat-ca">Xem tất cả →</Link>
          </div>
          {latest.map((p, i) => {
            const cat = p.categories?.[0]
            return (
              <Link key={p.id} href={'/posts/' + p.slug}>
                <span className="ordinal61">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <small>{cat && typeof cat === 'object' ? cat.title : 'Tin tức'}</small>
                  <h3>{p.title}</h3>
                </div>
              </Link>
            )
          })}
        </aside>
      )}
    </div>
  )
}
