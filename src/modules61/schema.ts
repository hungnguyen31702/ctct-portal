import { APIError, type CollectionConfig, type Access } from 'payload'
import { authenticated } from '../access/authenticated'
export const canReview = (id?: number | string) =>
  !!id &&
  (process.env.CTCT_REVIEWERS || '1')
    .split(',')
    .map((s) => s.trim())
    .includes(String(id))
const reviewer: Access = ({ req }) => canReview(req.user?.id)
const never = () => false
const edit = {
  read: authenticated,
  create: authenticated,
  update: authenticated,
  delete: authenticated,
}
const record = { read: reviewer, create: never, update: never, delete: never }
export const modules61: CollectionConfig[] = [
  {
    slug: 'cau-hoi',
    labels: { singular: 'Câu hỏi', plural: 'Ngân hàng câu hỏi' },
    admin: { group: 'Kiểm tra', useAsTitle: 'title', defaultColumns: ['title', 'topic'] },
    access: edit,
    fields: [
      { name: 'topic', type: 'text', label: 'Chủ đề', required: true },
      { name: 'title', type: 'text', label: 'Câu hỏi', required: true },
      ...['A', 'B', 'C', 'D'].map((x) => ({
        name: 'opt' + x,
        label: 'Phương án ' + x,
        type: 'text' as const,
        required: true,
      })),
      {
        name: 'answer',
        label: 'Đáp án đúng',
        type: 'select',
        options: ['A', 'B', 'C', 'D'],
        required: true,
      },
    ],
  },
  {
    slug: 'de-thi',
    labels: { singular: 'Đề kiểm tra', plural: 'Đề kiểm tra' },
    admin: { group: 'Kiểm tra', useAsTitle: 'title' },
    access: edit,
    fields: [
      { name: 'title', type: 'text', label: 'Tên đề', required: true },
      {
        name: 'questions',
        type: 'relationship',
        label: 'Chọn câu hỏi',
        relationTo: 'cau-hoi',
        hasMany: true,
        minRows: 1,
        maxRows: 100,
        required: true,
      },
      {
        name: 'pass',
        type: 'number',
        label: 'Tỷ lệ đạt (%)',
        min: 0,
        max: 100,
        defaultValue: 70,
        required: true,
      },
      { name: 'active', type: 'checkbox', label: 'Mở cho người đọc làm bài', defaultValue: false },
    ],
  },
  {
    slug: 'luot-thi',
    labels: { singular: 'Lượt thi', plural: 'Kết quả kiểm tra' },
    admin: {
      group: 'Kiểm tra',
      useAsTitle: 'title',
      defaultColumns: ['title', 'correct', 'total', 'percent', 'passed', 'createdAt'],
    },
    access: record,
    fields: [
      { name: 'title', type: 'text', label: 'Đề thi', required: true },
      { name: 'exam', type: 'number', label: 'Mã đề', index: true },
      { name: 'visitor', type: 'text', index: true, hidden: true },
      { name: 'correct', type: 'number', label: 'Đúng' },
      { name: 'total', type: 'number', label: 'Tổng số' },
      { name: 'percent', type: 'number', label: 'Điểm (%)' },
      { name: 'passed', type: 'checkbox', label: 'Đạt' },
    ],
  },
  {
    slug: 'nhat-ky-duyet',
    labels: { singular: 'Quyết định', plural: 'Lịch sử duyệt' },
    admin: {
      group: 'Biên tập',
      useAsTitle: 'title',
      defaultColumns: ['title', 'action', 'actor', 'note', 'createdAt'],
    },
    access: { ...record, read: authenticated },
    fields: [
      { name: 'target', type: 'text', index: true },
      { name: 'revision', type: 'text' },
      { name: 'title', type: 'text', label: 'Nội dung' },
      { name: 'actor', type: 'text', label: 'Người thực hiện' },
      { name: 'action', type: 'text', label: 'Thao tác' },
      { name: 'note', type: 'textarea', label: 'Ý kiến' },
      { name: 'transition', type: 'text', unique: true },
    ],
  },
]
export const publishPermit = Symbol.for('ctct61')
export function guard(c: CollectionConfig): CollectionConfig {
  if (c.slug === 'users')
    return {
      ...c,
      access: {
        ...c.access,
        update: ({ req }) =>
          canReview(req.user?.id) || (req.user ? { id: { equals: req.user.id } } : false),
        delete: reviewer,
        create: reviewer,
      },
    }
  if (!['posts', 'van-ban'].includes(c.slug)) return c
  return {
    ...c,
    admin: {
      ...c.admin,
      description: 'Lưu nháp rồi mở /nghiep-vu để gửi duyệt. Chỉ xuất bản tại màn hình duyệt.',
    },
    hooks: {
      ...c.hooks,
      beforeChange: [
        ({ data, context, originalDoc }) => {
          if (
            (data._status ?? originalDoc?._status) === 'published' &&
            context.ct61 !== publishPermit
          )
            throw new APIError('Hãy lưu nháp và gửi duyệt tại /nghiep-vu.', 400)
          return data
        },
        ...(c.hooks?.beforeChange || []),
      ],
    },
  }
}
