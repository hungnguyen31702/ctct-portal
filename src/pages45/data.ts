import { getPayload } from 'payload'
import config from '@payload-config'
import { day8, pretty } from '@/seven/feed8'
import { files } from '@/app/(frontend)/da-phuong-tien/catalog'
import { portalLabel, words } from '@/ctct/portalLabel'
import { extension } from '@/ctct/docs'
import { isAudio } from '@/ctct/radio/mp3'
import { sections } from '@/ctct/sections'
export type Story = {
  preview?: {
    image?: string
    caption?: string
    author?: string
    body: string
    minutes?: number
    radio?: { title: string; href: string }
  }

  title: string
  day: string
  href: string
  summary: string
  kind: number
  links: [string, string][]
}
export const tabs = ['Tin đơn vị', 'Truyền thanh', 'Pháp luật & Tư liệu', 'Gương điển hình']
export function calendar(raw?: string) {
  const today = day8(new Date().toISOString())
  const chosen =
    typeof raw === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(raw) &&
    raw >= '1900-01-01' &&
    raw <= '2199-12-31' &&
    Number.isFinite(Date.parse(raw)) &&
    new Date(raw).toISOString().startsWith(raw)
      ? raw
      : today
  const monday = Date.parse(chosen) - ((new Date(chosen).getUTCDay() + 6) % 7) * 86400000
  const date = (i: number) => new Date(monday + i * 86400000).toISOString().slice(0, 10)
  return { today, chosen, date, range: pretty(date(0)) + ' – ' + pretty(date(6)) }
}
function excerpt(text: string, title: string) {
  const s = text.normalize('NFC').replace(/\s+/g, ' ').trim()
  if (portalLabel(s) === portalLabel(title)) return ''
  return s.length > 175 ? s.slice(0, 175).replace(/\s+\S*$/, '') + '…' : s
}
export async function news(start: string, until: string) {
  const db = await getPayload({ config })
  const bounds = {
    greater_than_equal: new Date(start + 'T00:00:00+07:00').toISOString(),
    less_than: new Date(until + 'T00:00:00+07:00').toISOString(),
  }
  const [posts, docs, { byKey }] = await Promise.all([
    db.find({
      collection: 'posts',
      pagination: false,
      overrideAccess: false,
      draft: false,
      depth: 2,
      sort: ['-publishedAt', '-id'],
      where: {
        and: [
          { _status: { equals: 'published' } },
          {
            or: [
              { publishedAt: bounds },
              { and: [{ publishedAt: { exists: false } }, { createdAt: bounds }] },
            ],
          },
        ],
      },
      select: {
        title: true,
        slug: true,
        content: true,
        categories: true,
        heroImage: true,
        populatedAuthors: true,
        relatedPosts: true,
        meta: true,
        publishedAt: true,
        createdAt: true,
      },
    }),
    db.find({
      collection: 'van-ban',
      pagination: false,
      overrideAccess: false,
      draft: false,
      depth: 1,
      sort: '-issued',
      where: { and: [{ _status: { equals: 'published' } }, { issued: bounds }] },
      select: {
        title: true,
        code: true,
        agency: true,
        summary: true,
        kind: true,
        issued: true,
        file: true,
      },
    }),
    sections(db),
  ])
  const list: Story[] = []
  const covered = new Set<number>()
  for (const p of posts.docs) {
    const media = files(p.content?.root)
    const audio = media.some(isAudio)
    const documents = media.filter((m) => extension(m))
    const tags = (p.categories || []).flatMap((c) => (c && typeof c === 'object' ? [c] : []))
    const has = (key: string) => tags.some((c) => byKey[key]?.includes(c.id))
    const kind =
      audio || has('radio')
        ? 1
        : has('guong-dien-hinh')
          ? 3
          : documents.length ||
              has('phap-luat') ||
              has('giao-duc-chinh-tri') ||
              tags.some((c) => /tai lieu|van ban/.test(portalLabel(c.title)))
            ? 2
            : 0
    const href = '/posts/' + p.slug
    const links: [string, string][] = []
    if (audio) links.push(['Nghe bản tin', '/truyen-thanh?so=' + p.id + '-0'])
    if (media.some((m) => m.mimeType?.startsWith('video/')))
      links.push(['Video', '/da-phuong-tien?xem=video-' + p.id])
    if (new Set(media.filter((m) => m.mimeType?.startsWith('image/')).map((m) => m.id)).size >= 2)
      links.push(['Album', '/da-phuong-tien?xem=anh-' + p.id])
    if (documents.length) links.push(['Tệp kèm bài', href])
    documents.forEach((m) => covered.add(m.id))
    const text = (p.content?.root.children || [])
      .map((n) => words(n).trim())
      .filter(Boolean)
      .join(' ')
    const summary =
      excerpt(p.meta?.description || '', p.title) ||
      excerpt(text, p.title) ||
      tags.map((c) => c.title).join(' · ')
    const pic = [p.heroImage, p.meta?.image, ...media].find(
      (m) => typeof m === 'object' && m?.url && m.mimeType?.startsWith('image/'),
    )
    const image = pic && typeof pic === 'object' ? pic : undefined
    const related = (p.relatedPosts || []).find(
      (r) =>
        typeof r === 'object' && r?._status === 'published' && files(r.content?.root).some(isAudio),
    )
    const radio = audio ? p : typeof related === 'object' ? related : null
    list.push({
      preview: {
        image: image?.url || undefined,
        caption: words(image?.caption?.root) || image?.alt || '',
        author: p.populatedAuthors
          ?.map((a) => a.name)
          .filter(Boolean)
          .join(', '),
        body: (text || summary).slice(0, 3500),
        minutes: text ? Math.max(1, Math.ceil(text.split(/\s+/).length / 220)) : undefined,
        radio: radio
          ? { title: radio.title, href: '/truyen-thanh?so=' + radio.id + '-0' }
          : undefined,
      },
      title: p.title,
      day: day8(p.publishedAt || p.createdAt),
      href,
      summary,
      kind,
      links,
    })
  }
  for (const d of docs.docs) {
    if (
      !d.file ||
      typeof d.file !== 'object' ||
      !d.file.url ||
      !extension(d.file) ||
      covered.has(d.file.id)
    )
      continue
    covered.add(d.file.id)
    list.push({
      preview: {
        author: d.agency || '',
        body: [d.kind, d.code, d.summary].filter(Boolean).join(' · ').slice(0, 3500),
      },
      title: d.title,
      day: day8(d.issued),
      href: '/tai-lieu/' + d.id,
      summary: excerpt([d.kind, d.code, d.agency, d.summary].filter(Boolean).join(' · '), d.title),
      kind: 2,
      links: [],
    })
  }
  return list.sort((a, b) => b.day.localeCompare(a.day))
}
