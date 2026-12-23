import type { Payload, Where } from 'payload'
import type { Post } from '@/payload-types'
import { plainText } from './vietnamese'

type Filters = {
  q: string
  category: string
  from: string
  to: string
  page: number
  oldest: boolean
}

// Read just the Search plugin metadata in batches. Existing entries work without reindexing.
// For a larger library, move the folded text to a dedicated indexed field in PostgreSQL.
async function indexedMatches(payload: Payload, words: string[]) {
  const matches = new Set<Post['id']>()
  let page = 1
  while (true) {
    const batch = await payload.find({
      collection: 'search',
      depth: 0,
      limit: 200,
      page,
      sort: 'id',
      overrideAccess: false,
      select: { doc: true, title: true, slug: true, meta: { title: true, description: true } },
    })
    for (const hit of batch.docs) {
      if (hit.doc?.relationTo !== 'posts' || !hit.doc.value) continue
      const haystack = plainText(
        [hit.title, hit.meta?.title, hit.meta?.description, hit.slug].join(' '),
      )
      if (words.every((word) => haystack.includes(word))) {
        const value = hit.doc.value
        matches.add(typeof value === 'object' ? value.id : value)
      }
    }
    if (!batch.hasNextPage) break
    page++
  }
  return Array.from(matches)
}

const dayStart = (day: string) => Date.parse(day + 'T00:00:00+07:00')

export function validDate(day: string) {
  if (!day) return true
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(day)) return false
  const date = new Date(day + 'T00:00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day
}

export async function findArticles(payload: Payload, filter: Filters) {
  const { q, from, to, category, page, oldest } = filter
  const and: Where[] = [{ _status: { equals: 'published' } }]
  if (category) and.push({ categories: { in: [category] } })
  if (from)
    and.push({ publishedAt: { greater_than_equal: new Date(dayStart(from)).toISOString() } })
  if (to) and.push({ publishedAt: { less_than: new Date(dayStart(to) + 86400000).toISOString() } })
  if (q) {
    const folded = plainText(q)
    if (!folded) return null
    const ids = await indexedMatches(payload, folded.split(' '))
    if (!ids.length) return null
    and.push({ id: { in: ids } })
  }
  // Public access, sorting and pagination all apply to actual posts, not stale index entries.
  return payload.find({
    collection: 'posts',
    depth: 1,
    limit: 8,
    page,
    draft: false,
    overrideAccess: false,
    where: { and },
    sort: oldest ? ['publishedAt', 'id'] : ['-publishedAt', '-id'],
    select: {
      title: true,
      slug: true,
      categories: true,
      publishedAt: true,
      meta: true,
      heroImage: true,
    },
  })
}
