import { Journey as Chapters } from '@/new38/Journey'
import { catalog } from '../da-phuong-tien/catalog'
import { Exhibit } from '@/edition34/Exhibit'
import '@/edition34/theme.css'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Hành trình 283 · Dòng lịch sử' }
export default async function Journey({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const query = await searchParams
  const entries = (await catalog()).filter((e) => e.kind !== 'radio').reverse()
  const map = new Map<string, typeof entries>()
  for (const e of entries) {
    const key = e.id.replace(/^(anh|video)-/, '')
    const group = map.get(key) || []
    group.push(e)
    map.set(key, group)
  }
  const moments = Array.from(map.values(), (group) => {
    const e = group.find((g) => g.kind === 'anh') || group[0]
    const photos = e.kind === 'anh' ? e.items : e.cover ? [e.cover] : []
    const movie = group.find((g) => g.kind === 'video')
    return {
      id: e.id,
      title: e.title,
      info: e.info,
      date: e.date,
      event: e.eventDate || false,
      source: e.source,
      photos: photos.slice(0, 2),
      total: photos.length,
      video: movie?.items[0]?.src,
      tags: e.tags.slice(0, 2),
    }
  })
  return (
    <Chapters tab={query.tab || ''} deep={!!Object.keys(query).length} events={moments}>
      <Exhibit events={moments} />
    </Chapters>
  )
}
