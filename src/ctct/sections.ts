import { cache } from 'react'
import type { Payload, Where } from 'payload'
import { portalLabel } from './portalLabel'
export const groups = [
  [
    'tin-don-vi',
    'Tin đơn vị',
    'Tin tức hoạt động',
    'Tin hoạt động đơn vị',
    'Tin hoạt động',
    'Tin Lữ đoàn',
    'Hoạt động đơn vị',
  ],
  ['giao-duc-chinh-tri', 'Giáo dục chính trị'],
  [
    'phap-luat',
    'Pháp luật',
    'Tuyên truyền pháp luật',
    'Tuyên truyền phổ biến pháp luật',
    'Phổ biến giáo dục pháp luật',
    'Góc pháp luật',
  ],
  ['guong-dien-hinh', 'Gương điển hình', 'Gương người tốt việc tốt', 'Người tốt việc tốt'],
  ['radio', 'Truyền thanh nội bộ', 'Truyền thanh', 'Phát thanh nội bộ', 'Phát thanh'],
]
export const sections = cache(async (payload: Payload) => {
  const { docs } = await payload.find({
    collection: 'categories',
    depth: 0,
    pagination: false,
    overrideAccess: false,
  })
  function expand(ids: number[]) {
    const found = new Set(ids)
    let n
    do {
      n = found.size
      for (const c of docs) if (typeof c.parent === 'number' && found.has(c.parent)) found.add(c.id)
    } while (n !== found.size)
    return Array.from(found)
  }
  const byKey: Record<string, number[]> = {}
  for (const group of groups) {
    const names = group.map(portalLabel)
    byKey[group[0]] = expand(
      docs
        .filter(
          (c) => names.includes(portalLabel(c.title)) || names.includes(portalLabel(c.slug || '')),
        )
        .map((c) => c.id),
    )
  }
  return { byKey, expand }
})
const radioPosts = cache(async (payload: Payload) => {
  const ids = (await sections(payload)).byKey.radio
  if (!ids.length) return []
  return (
    await payload.find({
      collection: 'posts',
      pagination: false,
      depth: 0,
      overrideAccess: false,
      draft: false,
      select: { title: true },
      where: { and: [{ _status: { equals: 'published' } }, { categories: { in: ids } }] },
    })
  ).docs.map((p) => p.id)
})
export async function newsWhere(payload: Payload, ids?: number[], archive = false): Promise<Where> {
  const { byKey, expand } = await sections(payload)
  const and: Where[] = [{ _status: { equals: 'published' } }]
  if (ids) and.push(ids.length ? { categories: { in: expand(ids) } } : { id: { exists: false } })
  if (!archive || !ids?.some((i) => byKey.radio.includes(i))) {
    const skip = await radioPosts(payload)
    if (skip.length) and.push({ id: { not_in: skip } })
  }
  return { and }
}
