import type { CollectionConfig, Payload, PayloadRequest } from 'payload'
import { APIError } from 'payload'
import { authenticated } from '@/access/authenticated'
import { isAudio } from '@/ctct/radio/mp3'

type Ref = number | { id: number } | null
type Input = {
  source?: Ref
  article?: Ref
  cover?: Ref
  recording?: Ref
  exam?: Ref
  snapshot?: unknown
}
const id = (x: Ref | undefined) => (x && typeof x === 'object' ? x.id : x)
export const refs = ['source', 'article', 'cover', 'recording', 'exam'] as const
export const refNames = {
  source: 'Văn bản nguồn',
  article: 'Bài đọc',
  cover: 'Ảnh bìa',
  recording: 'Bản thu',
  exam: 'Đề kiểm tra',
}
type Key = (typeof refs)[number]
type Stamp = Partial<Record<Key, string>>
export async function resolve(db: Payload, d: Input, req?: PayloadRequest) {
  const opts = { draft: false, req, disableErrors: true, depth: 0 } as const
  const [doc, post, cover, clip, exam] = await Promise.all([
    id(d.source)
      ? db.findByID({
          ...opts,
          collection: 'van-ban',
          id: id(d.source)!,
          overrideAccess: false,
          depth: 1,
        })
      : null,
    id(d.article)
      ? db.findByID({ ...opts, collection: 'posts', id: id(d.article)!, overrideAccess: false })
      : null,
    id(d.cover)
      ? db.findByID({ ...opts, collection: 'media', id: id(d.cover)!, overrideAccess: false })
      : null,
    id(d.recording)
      ? db.findByID({ ...opts, collection: 'media', id: id(d.recording)!, overrideAccess: false })
      : null,
    id(d.exam) ? db.findByID({ ...opts, collection: 'de-thi', id: id(d.exam)!, depth: 1 }) : null,
  ])
  const file = doc?.file && typeof doc.file === 'object' ? doc.file : null
  const stamp: Stamp = {}
  const mark = (v: { id: number; updatedAt: string }) => v.id + '@' + v.updatedAt
  if (doc?._status === 'published' && file?.url) stamp.source = mark(doc) + '/' + mark(file)
  if (post?._status === 'published') stamp.article = mark(post)
  if (cover?.url && cover.mimeType?.startsWith('image/')) stamp.cover = mark(cover)
  if (isAudio(clip) && clip) stamp.recording = mark(clip)
  if (
    exam?.active &&
    exam.questions?.length &&
    exam.questions.every((q) => q && typeof q === 'object')
  )
    stamp.exam =
      mark(exam) + '/' + exam.questions.map((q) => (typeof q === 'object' ? mark(q) : '')).join(',')
  const old = (d.snapshot || {}) as Stamp
  const missing = refs.filter((k) => (k === 'source' || id(d[k])) && !stamp[k])
  const changed = refs.filter((k) => stamp[k] !== old[k] || missing.includes(k))
  return {
    stamp,
    missing,
    changed,
    source: doc && { title: doc.title, id: doc.id, code: doc.code, agency: doc.agency },
    post: post && { title: post.title, slug: post.slug },
    image: cover?.url,
    clip: clip?.url,
    exam: exam && { id: exam.id, title: exam.title },
  }
}
export const Topic: CollectionConfig = {
  slug: 'chuyen-de',
  labels: { singular: 'Chuyên đề', plural: 'Chuyên đề học tập' },
  admin: {
    useAsTitle: 'title',
    group: 'Học liệu',
    defaultColumns: ['title', 'subject', 'updatedAt', '_status'],
  },
  access: {
    read: authenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
    readVersions: authenticated,
  },
  versions: { drafts: true, maxPerDoc: 30 },
  hooks: {
    beforeChange: [
      async ({ req, data, originalDoc }) => {
        const item = { ...originalDoc, ...data }
        const linked = await resolve(req.payload, item, req)
        if (
          data._status === 'published' &&
          (linked.missing.length ||
            !originalDoc ||
            refs.some((k) => linked.stamp[k] !== originalDoc.snapshot?.[k]))
        )
          throw new APIError('Nguồn thay đổi. Hãy rà soát và gửi lại bản nháp.', 400)
        data.snapshot = linked.stamp
        return data
      },
    ],
  },
  fields: [
    { type: 'text', name: 'title', label: 'Tên buổi học', required: true, maxLength: 150 },
    { type: 'text', name: 'subject', label: 'Chủ đề', required: true, maxLength: 70 },
    { type: 'textarea', name: 'goal', label: 'Mục tiêu buổi học', required: true, maxLength: 350 },
    {
      type: 'relationship',
      name: 'source',
      label: 'Văn bản gốc đã xuất bản',
      relationTo: 'van-ban',
      required: true,
      filterOptions: { _status: { equals: 'published' } },
      admin: {
        description:
          'Khi văn bản hoặc tệp thay đổi, chuyên đề sẽ tạm ẩn cho tới khi được rà soát và xuất bản lại.',
      },
    },
    {
      type: 'array',
      name: 'slides',
      label: 'Kế hoạch trình chiếu',
      minRows: 1,
      maxRows: 40,
      required: true,
      labels: { singular: 'Trang chiếu', plural: 'Trang chiếu' },
      fields: [
        { type: 'text', name: 'heading', label: 'Tiêu đề', required: true, maxLength: 100 },
        {
          type: 'textarea',
          name: 'body',
          label: 'Nội dung trình bày',
          required: true,
          maxLength: 500,
        },
        {
          type: 'number',
          name: 'minutes',
          label: 'Thời lượng (phút)',
          required: true,
          min: 1,
          max: 120,
          defaultValue: 5,
        },
        {
          type: 'text',
          name: 'reference',
          label: 'Trang, điều hoặc mục trong văn bản gốc',
          maxLength: 100,
        },
        {
          type: 'number',
          name: 'cue',
          label: 'Mốc nghe (giây, để trống nếu không dùng)',
          min: 0,
          max: 86400,
        },
      ],
    },
    {
      type: 'upload',
      name: 'cover',
      relationTo: 'media',
      label: 'Ảnh bìa',
      filterOptions: { mimeType: { contains: 'image/' } },
    },
    {
      type: 'relationship',
      name: 'article',
      relationTo: 'posts',
      label: 'Bài đọc thêm',
      filterOptions: { _status: { equals: 'published' } },
    },
    {
      type: 'upload',
      name: 'recording',
      relationTo: 'media',
      label: 'Bản thu dùng khi trình chiếu',
      admin: { description: 'Chọn âm thanh từ Media. Chỉ đặt mốc nghe khi có bản thu.' },
    },
    {
      type: 'relationship',
      name: 'exam',
      relationTo: 'de-thi',
      label: 'Đề củng cố đang mở',
      filterOptions: { active: { equals: true } },
    },
    { type: 'json', name: 'snapshot', admin: { hidden: true } },
  ],
}
