import config from '@payload-config'
import { getPayload } from 'payload'
import { files } from '@/app/(frontend)/da-phuong-tien/catalog'
import { extension } from '@/ctct/docs'
import { isAudio } from '@/ctct/radio/mp3'
import { portalLabel, words } from '@/ctct/portalLabel'
export const day8 = (s: string) =>
  new Date(new Date(s).getTime() + 25200000).toISOString().slice(0, 10)
export const pretty = (s: string) => s.split('-').reverse().join('/')
export async function feed(start?: string, end?: string) {
  const db = await getPayload({ config })
  const data = await db.find({
    collection: 'posts',
    depth: 2,
    overrideAccess: false,
    draft: false,
    sort: ['-publishedAt', '-id'],
    pagination: false,
    where: { _status: { equals: 'published' } },
    select: {
      title: true,
      slug: true,
      meta: true,
      categories: true,
      publishedAt: true,
      createdAt: true,
      heroImage: true,
      content: true,
    },
  })
  return data.docs
    .flatMap((p) => {
      const date = day8(p.publishedAt || p.createdAt)
      if ((start && date < start) || (end && date > end)) return []
      const items = files(p.content?.root)
      const tags = (p.categories || []).flatMap((c) =>
        typeof c === 'object' && c ? [c.title] : [],
      )
      const cover = p.heroImage && typeof p.heroImage === 'object' ? p.heroImage : null
      const photos = Array.from(
        new Set(
          [cover, ...items].flatMap((f) =>
            f?.mimeType?.startsWith('image/') && f.url ? [f.url] : [],
          ),
        ),
      )
      const meta = p.meta?.image
      const image =
        photos[0] ||
        (meta && typeof meta === 'object' && meta.mimeType?.startsWith('image/') ? meta.url : null)
      const href = '/posts/' + p.slug
      const audio = items.some(isAudio),
        video = items.some((m) => m.mimeType?.startsWith('video/')),
        doc = items.some((m) => extension(m))
      const album = photos.length > 1
      const actions = [
        ...(audio ? [['Nghe', '/truyen-thanh?so=' + p.id + '-0']] : []),
        ...(video ? [['Video', '/da-phuong-tien?xem=video-' + p.id]] : []),
        ...(album ? [['Album', '/da-phuong-tien?xem=anh-' + p.id]] : []),
        ...(doc ? [['Tệp kèm bài', href]] : []),
      ]
      return [
        {
          href,
          id: p.id,
          title: p.title,
          date,
          image,
          tags,
          minutes: Math.max(1, Math.ceil(words(p.content?.root).split(/\s+/).length / 220)),
          summary: (p.meta?.description || words(p.content?.root)).slice(0, 320),
          actions,
          doc,
          audio,
          album,
          video,
          unit: tags.some((t) =>
            /tin (tuc |hoat dong )?(hoat dong|don vi|lu doan)/.test(portalLabel(t)),
          ),
        },
      ]
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
}
