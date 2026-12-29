import { catalog, type Asset } from '@/app/(frontend)/da-phuong-tien/catalog'
export type Moment = {
  id: string
  title: string
  source: string
  info: string
  date: string
  tags: string[]
  photos: Asset[]
  videos: Asset[]
  demo: boolean
}
export async function records() {
  const result = new Map<string, Moment>()
  for (const e of await catalog()) {
    if (e.kind === 'radio') continue
    const id = e.id.replace(/^(anh|video)-/, '')
    const m: Moment = result.get(id) || {
      id: e.id,
      title: e.title.replace(/^\s*\[MẪU 283\]\s*/i, ''),
      demo: /^\s*\[MẪU 283\]/i.test(e.title),
      source: e.source,
      info: e.info,
      date: e.date,
      tags: e.tags,
      photos: [],
      videos: [],
    }
    if (e.kind === 'anh') {
      m.photos = e.items
      m.id = e.id
    } else {
      m.videos = e.items
      if (!m.photos.length && e.cover) m.photos = [e.cover]
    }
    result.set(id, m)
  }
  return [...result.values()].sort((a, b) => b.date.localeCompare(a.date))
}
