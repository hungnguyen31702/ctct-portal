import config from '@payload-config'
import { getPayload } from 'payload'
import type { Media } from '@/payload-types'
import { words, portalLabel } from './portalLabel'
export function extension(m: Media) {
  const ext = (m.filename || m.url?.split('?')[0] || '').split('.').pop()?.toLowerCase()
  if (ext === 'pdf' || m.mimeType === 'application/pdf') return 'PDF'
  if (
    ext === 'docx' ||
    m.mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  )
    return 'DOCX'
  return ''
}
function extract(node: unknown): Media[] {
  if (!node || typeof node !== 'object') return []
  if (
    'type' in node &&
    node.type === 'upload' &&
    'relationTo' in node &&
    node.relationTo === 'media' &&
    'value' in node &&
    typeof node.value === 'object' &&
    node.value &&
    'url' in node.value &&
    node.value.url &&
    extension(node.value as Media)
  )
    return [node.value as Media]
  if ('type' in node && node.type === 'block' && 'fields' in node) {
    const f = node.fields
    if (
      f &&
      typeof f === 'object' &&
      'blockType' in f &&
      f.blockType === 'mediaBlock' &&
      'media' in f &&
      f.media &&
      typeof f.media === 'object' &&
      'url' in f.media &&
      f.media.url &&
      extension(f.media as Media)
    )
      return [f.media as Media]
  }
  return 'children' in node && Array.isArray(node.children) ? node.children.flatMap(extract) : []
}
export async function documents() {
  const db = await getPayload({ config })
  const docs = [] as {
    id: number
    href: string
    summary: string
    title: string
    date: string
    type: string
    subject: string
    code: string
    agency: string
    terms: string
    files: Media[]
  }[]
  for (let page = 1; ; page++) {
    const batch = await db.find({
      collection: 'posts',
      limit: 50,
      page,
      depth: 2,
      overrideAccess: false,
      draft: false,
      sort: '-id',
      where: { _status: { equals: 'published' } },
      select: {
        title: true,
        content: true,
        slug: true,
        categories: true,
        publishedAt: true,
        createdAt: true,
      },
    })
    for (const post of batch.docs) {
      const files = Array.from(new Map(extract(post.content?.root).map((m) => [m.id, m])).values())
      if (!files.length) continue
      const lines = post.content.root.children
        .map((n) => words(n).trim())
        .flatMap((t) => t.split('\n'))
      const field = (name: string) =>
        lines
          .find((t) => t.startsWith(name + ':'))
          ?.slice(name.length + 1)
          .trim() || ''
      const categories = (post.categories || []).flatMap((c) =>
        typeof c === 'object' ? [c.title] : [],
      )
      const code = field('Số hiệu'),
        agency = field('Cơ quan ban hành'),
        subject = field('Chủ đề') || categories[0] || 'Khác',
        type = field('Loại văn bản') || 'Tài liệu'
      const iso = field('Ngày ban hành').split('/').reverse().join('-')
      const date =
        /^\d{4}-\d{2}-\d{2}$/.test(iso) &&
        Number.isFinite(Date.parse(iso)) &&
        new Date(iso).toISOString().startsWith(iso)
          ? iso
          : ''
      docs.push({
        id: post.id,
        href: '/posts/' + post.slug,
        summary: '',
        title: post.title,
        date,
        code,
        agency,
        subject,
        type,
        terms: portalLabel(
          [
            post.title,
            code,
            agency,
            subject,
            type,
            field('Từ khóa'),
            ...categories,
            ...files.map((f) => f.filename),
          ].join(' '),
        ),
        files,
      })
    }
    if (!batch.hasNextPage) break
  }
  for (let page = 1; ; page++) {
    const batch = await db.find({
      collection: 'van-ban',
      limit: 50,
      page,
      depth: 1,
      overrideAccess: false,
      draft: false,
      sort: '-id',
      where: { _status: { equals: 'published' } },
    })
    for (const d of batch.docs) {
      const file = d.file
      if (!file || typeof file !== 'object' || !file.url || !extension(file)) continue
      docs.push({
        id: d.id,
        href: '/tai-lieu/' + d.id,
        title: d.title,
        summary: d.summary || '',
        type: d.kind,
        agency: d.agency,
        subject: d.subject,
        code: d.code || '',
        date: new Date(d.issued).toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }),
        files: [file],
        terms: portalLabel(
          [d.title, d.code, d.kind, d.agency, d.subject, d.summary, d.keywords, file.filename].join(
            ' ',
          ),
        ),
      })
    }
    if (!batch.hasNextPage) break
  }
  const formal = new Set(
    docs.filter((d) => d.href.startsWith('/tai-lieu/')).flatMap((d) => d.files.map((f) => f.id)),
  )
  for (const d of docs)
    if (d.href.startsWith('/posts/'))
      d.files = d.files.filter((f) => {
        if (formal.has(f.id)) return false
        formal.add(f.id)
        return true
      })
  return docs
    .filter((d) => d.files.length)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
}
