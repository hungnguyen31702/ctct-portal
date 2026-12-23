import type { CollectionConfig } from 'payload'
import { ValidationError } from 'payload'
import { authenticated } from '../access/authenticated'
import { authenticatedOrPublished } from '../access/authenticatedOrPublished'
import { portalLabel } from '../ctct/portalLabel'

export const VanBan: CollectionConfig = {
  slug: 'van-ban',
  labels: { singular: 'Văn bản', plural: 'Văn bản' },
  admin: {
    group: 'Kho tư liệu',
    useAsTitle: 'title',
    defaultColumns: ['title', 'code', 'agency', 'issued', '_status'],
    listSearchableFields: ['title', 'code', 'agency', 'subject', 'keywords'],
  },
  access: {
    create: authenticated,
    update: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    readVersions: authenticated,
  },
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        const row = { ...originalDoc, ...data }
        const code = String(row.code || '')
          .trim()
          .toLowerCase()
          .replace(/\s+/g, '')
        const agency = portalLabel(row.agency || '')
        const key =
          code && agency && row.issued
            ? JSON.stringify([
                code,
                agency,
                new Date(row.issued)
                  .toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' })
                  .slice(0, 4),
              ])
            : null
        if (key) {
          const match = await req.payload.find({
            collection: 'van-ban',
            req,
            depth: 0,
            limit: 1,
            where: { identity: { equals: key } },
          })
          if (match.docs.some((d) => d.id !== originalDoc?.id))
            throw new ValidationError({
              errors: [
                {
                  path: 'code',
                  message: 'Trùng số hiệu, cơ quan và năm ban hành. Hãy kiểm tra văn bản đã có.',
                },
              ],
            })
        }
        data.identity = key
        const id = row.file?.id ?? row.file
        if (id) {
          const file = await req.payload.findByID({
            collection: 'media',
            id,
            req,
            depth: 0,
            overrideAccess: false,
          })
          if (
            !/\.(pdf|docx)$/i.test(file.filename || '') ||
            ![
              'application/pdf',
              'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            ].includes(file.mimeType || '')
          )
            throw new ValidationError({
              errors: [{ path: 'file', message: 'Vui lòng chọn PDF hoặc DOCX.' }],
            })
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'title', label: 'Tên văn bản', type: 'text', required: true },
    {
      name: 'kind',
      label: 'Loại văn bản',
      type: 'select',
      required: true,
      options: [
        'Chỉ thị',
        'Nghị quyết',
        'Văn bản quy phạm pháp luật',
        'Tài liệu giáo dục chính trị',
        'Bài viết tuyên truyền',
        'Kịch bản tọa đàm, diễn đàn',
        'Tin, bài truyền thanh',
        'Kế hoạch',
        'Hướng dẫn',
        'Khác',
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'code', label: 'Số hiệu (nếu có)', type: 'text', maxLength: 100 },
        {
          name: 'issued',
          label: 'Ngày ban hành',
          type: 'date',
          required: true,
          admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' } },
        },
      ],
    },
    { name: 'agency', label: 'Cơ quan ban hành', type: 'text', required: true, maxLength: 180 },
    { name: 'subject', label: 'Chủ đề', type: 'text', required: true },
    { name: 'keywords', label: 'Từ khóa', type: 'text' },
    { name: 'summary', label: 'Trích yếu', type: 'textarea' },
    {
      name: 'file',
      label: 'Tệp PDF hoặc DOCX',
      type: 'upload',
      relationTo: 'media',
      required: true,
      admin: {
        description:
          'Tệp Media có thể truy cập bằng đường dẫn trực tiếp. Chỉ chọn tài liệu được phép chia sẻ.',
      },
      filterOptions: {
        mimeType: {
          in: [
            'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          ],
        },
      },
    },
    { name: 'identity', type: 'text', unique: true, admin: { hidden: true } },
  ],
}
