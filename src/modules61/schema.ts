import { APIError, type CollectionConfig, type Access } from 'payload'
import { authenticated } from '../access/authenticated'
type Account = { id: number | string; ctRole?: string | null } | null | undefined
export const rootID = '1'
export function isAdmin(u: Account) {
  return !!u && (String(u.id) === rootID || u.ctRole === 'admin')
}
export function canReview(u: Account) {
  return isAdmin(u) || u?.ctRole === 'reviewer'
}
export const adminOnly: Access = ({ req }) => isAdmin(req.user)
const reviewer: Access = ({ req }) => canReview(req.user)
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
      admin: {
        ...c.admin,
        defaultColumns: ['name', 'email', 'ctRole'],
        description:
          'Tài khoản gốc ID ' +
          rootID +
          ' luôn là quản trị viên. Chỉ quản trị viên được đổi vai trò.',
      },
      fields: [
        ...c.fields,
        {
          name: 'ctRole',
          type: 'select',
          label: 'Vai trò',
          defaultValue: 'editor',
          options: [
            { label: 'Biên tập viên', value: 'editor' },
            { label: 'Chính trị viên', value: 'reviewer' },
            { label: 'Quản trị viên', value: 'admin' },
          ],
          access: {
            create: ({ req }) => isAdmin(req.user),
            update: ({ req }) => isAdmin(req.user),
          },
          hooks: {
            beforeChange: [
              ({ originalDoc, value }) => (String(originalDoc?.id) === rootID ? 'admin' : value),
            ],
            afterRead: [
              ({ data, value }) => (String(data?.id) === rootID ? 'admin' : value || 'editor'),
            ],
          },
        },
      ],
      access: {
        ...c.access,
        create: adminOnly,
        delete: ({ req }) => (isAdmin(req.user) ? { id: { not_equals: Number(rootID) } } : false),
        update: adminOnly,
        read: ({ req }) =>
          isAdmin(req.user) || (req.user ? { id: { equals: req.user.id } } : false),
        unlock: adminOnly,
      },
    }
  if (c.slug === 'pages')
    return {
      ...c,
      access: { ...c.access, create: adminOnly, update: adminOnly, delete: adminOnly },
    }
  if (c.slug === 'media' || c.slug === 'categories')
    return { ...c, access: { ...c.access, delete: adminOnly } }
  if (!['posts', 'van-ban', 'chuyen-de'].includes(c.slug)) return c
  return {
    ...c,
    access: { ...c.access, delete: reviewer },
    admin: {
      ...c.admin,
      description:
        'Lưu nháp rồi mở /admin/kiem-duyet để gửi duyệt. Chỉ xuất bản tại màn hình duyệt.',
    },
    hooks: {
      ...c.hooks,
      beforeChange: [
        ({ data, context, originalDoc }) => {
          if (
            (data._status ?? originalDoc?._status) === 'published' &&
            context.ct61 !== publishPermit
          )
            throw new APIError('Hãy lưu nháp và gửi duyệt tại /admin/kiem-duyet.', 400)
          return data
        },
        ...(c.hooks?.beforeChange || []),
      ],
    },
  }
}

export const tools65: import('payload').Plugin = (config) => {
  const names: Record<string, string> = {
    redirects: 'Chuyển hướng liên kết',
    forms: 'Biểu mẫu',
    'form-submissions': 'Phản hồi biểu mẫu',
    search: 'Kết quả tìm kiếm',
  }
  for (const c of config.collections || []) {
    const name = names[c.slug]
    if (!name) continue
    c.labels = { singular: name, plural: name }
    c.admin = { ...c.admin, group: 'Tiện ích' }
    c.access = {
      ...c.access,
      update: adminOnly,
      delete: adminOnly,
      ...(c.slug === 'form-submissions' ? { read: adminOnly } : { create: adminOnly }),
    }
  }
  return config
}
