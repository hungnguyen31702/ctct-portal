import { getPayload } from 'payload'
import config from '@payload-config'
import type { Media } from '@/payload-types'
import { portalLabel, words } from '@/ctct/portalLabel'
import { sections } from '@/ctct/sections'
import { isAudio } from '@/ctct/radio/mp3'
export type Asset = { src: string; alt: string; caption: string }
export type Entry = {
  id: string
  kind: 'anh' | 'video' | 'radio'
  title: string
  source: string
  info: string
  date: string
  eventDate?: boolean
  stamp: string
  cover?: Asset
  items: Asset[]
  tags: string[]
}
export function files(node: unknown): Media[] {
  if (!node || typeof node !== 'object') return []
  if ('type' in node && node.type === 'block' && 'fields' in node) return files(node.fields)
  if (
    'blockType' in node &&
    node.blockType === 'mediaBlock' &&
    'media' in node &&
    typeof node.media === 'object' &&
    node.media &&
    'url' in node.media
  )
    return [node.media as Media]
  if (
    'type' in node &&
    node.type === 'upload' &&
    'relationTo' in node &&
    node.relationTo === 'media' &&
    'value' in node &&
    node.value &&
    typeof node.value === 'object' &&
    'url' in node.value
  )
    return [node.value as Media]
  return 'children' in node && Array.isArray(node.children) ? node.children.flatMap(files) : []
}
const asset = (m: Media): Asset => ({
  src: m.url!,
  alt: m.alt || '',
  caption: words(m.caption?.root) || m.alt || '',
})
const image = (m: Media) => m.url && m.mimeType?.startsWith('image/')
const day = (s: string) => new Date(Date.parse(s) + 7 * 3600000).toISOString().slice(0, 10)
export async function catalog() {
  const payload = await getPayload({ config })
  const radio = (await sections(payload)).byKey.radio
  const result: Entry[] = []
  function add(
    id: string,
    title: string,
    source: string,
    stamp: string,
    info: string,
    items: Media[],
    tags: string[],
    album: boolean,
    air: boolean,
  ) {
    const media = Array.from(new Map(items.filter((m) => m.url).map((m) => [m.id, m])).values())
    const photos = media.filter(image).map(asset)
    const videos = media.filter((m) => m.mimeType?.startsWith('video/')).map(asset)
    const sound = media.filter(isAudio).map(asset)
    const when = info.match(/^Ngày sự kiện\s*:\s*(\d{2})\/(\d{2})\/(\d{4})\s*[-–—.]?\s*/i)
    let date = day(stamp),
      eventDate = false
    if (when) {
      const iso = when[3] + '-' + when[2] + '-' + when[1]
      if (Number.isFinite(Date.parse(iso)) && new Date(iso).toISOString().slice(0, 10) === iso) {
        date = iso
        eventDate = true
        info = info.slice(when[0].length)
      }
    }
    const base = { eventDate, title, source, stamp, info, date, tags, cover: photos[0] }
    if (photos.length >= 2 || ((album || eventDate) && photos.length))
      result.push({ ...base, id: 'anh-' + id, kind: 'anh', items: photos })
    if (videos.length) result.push({ ...base, id: 'video-' + id, kind: 'video', items: videos })
    if (air && sound.length)
      result.push({ ...base, id: 'radio-' + id, kind: 'radio', items: sound })
  }
  let page = 1
  while (true) {
    const batch = await payload.find({
      collection: 'posts',
      page,
      limit: 60,
      sort: '-id',
      depth: 2,
      overrideAccess: false,
      draft: false,
      where: { _status: { equals: 'published' } },
      select: {
        title: true,
        slug: true,
        publishedAt: true,
        createdAt: true,
        heroImage: true,
        categories: true,
        content: true,
        meta: true,
      },
    })
    for (const p of batch.docs) {
      const tags = (p.categories || []).flatMap((c) => (typeof c === 'object' ? [c.title] : []))
      const air =
        p.categories?.some((c) => radio.includes(typeof c === 'object' ? c.id : c)) || false
      const hero =
        p.heroImage && typeof p.heroImage === 'object' && image(p.heroImage) ? [p.heroImage] : []
      add(
        String(p.id),
        p.title,
        '/posts/' + p.slug,
        p.publishedAt || p.createdAt,
        p.meta?.description || '',
        [...hero, ...files(p.content?.root)],
        tags,
        tags.some((t) => ['hinh anh hoat dong', 'album anh', 'album'].includes(portalLabel(t))),
        air,
      )
    }
    if (!batch.hasNextPage) break
    page++
  }
  const pages = await payload.find({
    collection: 'pages',
    pagination: false,
    depth: 1,
    overrideAccess: false,
    draft: false,
    where: {
      and: [
        { _status: { equals: 'published' } },
        {
          or: [
            { title: { equals: 'Hình ảnh hoạt động' } },
            { slug: { equals: 'hinh-anh-hoat-dong' } },
          ],
        },
      ],
    },
    select: {
      title: true,
      slug: true,
      layout: true,
      publishedAt: true,
      createdAt: true,
      meta: true,
    },
  })
  for (const p of pages.docs)
    add(
      'trang-' + p.id,
      p.title,
      '/' + p.slug,
      p.publishedAt || p.createdAt,
      p.meta?.description || '',
      p.layout.flatMap(files),
      [],
      true,
      false,
    )
  return result.sort((a, b) => b.date.localeCompare(a.date) || b.stamp.localeCompare(a.stamp))
}
