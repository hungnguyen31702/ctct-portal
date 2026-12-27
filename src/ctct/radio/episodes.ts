import { files } from '@/app/(frontend)/da-phuong-tien/catalog'
import { portalLabel } from '../portalLabel'

import { labels } from './chapters'
import { getPayload } from 'payload'
import config from '@payload-config'
import { type Episode } from '@/ctct/radio/Station'
import { isAudio } from '@/ctct/radio/mp3'
// Only extract published Lexical text. Do not copy unrelated media metadata.
function scriptText(node: unknown): string {
  if (!node || typeof node !== 'object' || !('type' in node)) return ''
  if (node.type === 'text' && 'text' in node && typeof node.text === 'string') return node.text
  if (node.type === 'linebreak') return '\n'
  if (node.type === 'block' || !('children' in node) || !Array.isArray(node.children)) return ''
  const text = node.children.map(scriptText).join('')
  return (
    text + (['paragraph', 'heading', 'listitem', 'quote'].includes(String(node.type)) ? '\n' : '')
  )
}
function clips(node: unknown): string[] {
  if (!node || typeof node !== 'object') return []
  if ('type' in node && node.type === 'upload' && 'value' in node && isAudio(node.value))
    return [node.value.url]
  if ('type' in node && node.type === 'block' && 'fields' in node) {
    const f = node.fields
    if (
      f &&
      typeof f === 'object' &&
      'blockType' in f &&
      f.blockType === 'mediaBlock' &&
      'media' in f &&
      isAudio(f.media)
    )
      return [f.media.url]
  }
  return 'children' in node && Array.isArray(node.children) ? node.children.flatMap(clips) : []
}
// A track followed by its own text may contain local timestamps. Old posts
// with consecutive audio blocks keep their single shared transcript.
function trackScripts(root: unknown, count: number) {
  if (
    count < 2 ||
    !root ||
    typeof root !== 'object' ||
    !('children' in root) ||
    !Array.isArray(root.children)
  )
    return
  const sections: string[] = []
  let intro = ''
  for (const node of root.children) {
    if (clips(node).length) {
      sections.push('')
      continue
    }
    if (!sections.length) intro += scriptText(node)
    else sections[sections.length - 1] += scriptText(node)
  }
  if (sections.length === count && sections.every((s) => s.trim())) {
    sections[0] = intro + sections[0]
    return sections.map((s) => s.trim())
  }
}
export async function getEpisodes(latest = false) {
  const payload = await getPayload({ config })

  const episodes: Episode[] = []
  {
    let page = 1
    while (true) {
      const result = await payload.find({
        collection: 'posts',
        depth: 2,
        overrideAccess: false,
        draft: false,
        page,
        limit: latest ? 6 : 50,
        sort: ['-publishedAt', '-id'],
        where: { _status: { equals: 'published' } },
        select: {
          title: true,
          slug: true,
          publishedAt: true,
          createdAt: true,
          content: true,
          heroImage: true,
          categories: true,
        },
      })
      for (const p of result.docs) {
        const tracks = clips(p.content?.root)
        const images = files(p.content?.root).flatMap((m) =>
          m.mimeType?.startsWith('image/') && m.url ? [m.url] : [],
        )
        const cover =
          typeof p.heroImage === 'object' && p.heroImage?.mimeType?.startsWith('image/')
            ? p.heroImage.url
            : null
        const topics = (p.categories || []).flatMap((c) =>
          c &&
          typeof c === 'object' &&
          !['truyen thanh', 'truyen thanh noi bo', 'phat thanh', 'phat thanh noi bo'].includes(
            portalLabel(c.title),
          )
            ? [c.title]
            : [],
        )
        const split = latest ? undefined : trackScripts(p.content?.root, tracks.length)
        const common = latest || !tracks.length ? '' : scriptText(p.content?.root).trim()
        tracks.forEach((src, i) => {
          const script = split?.[i] ?? common
          episodes.push({
            images: images.length ? images : cover ? [cover] : [],
            id: p.id + '-' + i,
            src,
            title: p.title + (tracks.length > 1 ? ' • Phần ' + (i + 1) : ''),
            href: '/posts/' + p.slug,
            topics: Array.from(new Set([...topics, ...labels(p.title + '\n' + script)])),
            single: tracks.length === 1 || !!split,
            script,
            date: new Date(Date.parse(p.publishedAt || p.createdAt) + 7 * 3600000)
              .toISOString()
              .slice(0, 10),
          })
        })
      }
      if ((latest && episodes.length) || !result.hasNextPage) break
      page++
    }
  }
  return latest ? episodes.slice(0, 1) : episodes
}
