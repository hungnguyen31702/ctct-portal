import type { Payload } from 'payload'
import { resolve } from './topic'
export async function lessons(db: Payload, draft = false, id?: number) {
  const batch = await db.find({
    collection: 'chuyen-de',
    draft,
    depth: 0,
    pagination: false,
    sort: '-updatedAt',
    where: {
      ...(!draft ? { _status: { equals: 'published' } } : {}),
      ...(id ? { id: { equals: id } } : {}),
    },
  })
  const items = []
  for (const row of batch.docs) {
    const links = await resolve(db, row)
    const duration = row.slides?.reduce((sum, x) => sum + (Number(x.minutes) || 0), 0) || 0
    items.push({ ...row, links, duration })
  }
  return items
}
export async function live(db: Payload, id?: number) {
  return (await lessons(db, false, id)).filter(
    (d) => d._status === 'published' && !d.links.changed.length && d.slides?.length,
  )
}
