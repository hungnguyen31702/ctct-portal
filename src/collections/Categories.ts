import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { slugField } from 'payload'

export const Categories: CollectionConfig = {
  slug: 'categories',
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      label: 'Tên chuyên mục',
      type: 'text',
      required: true,
    },
    slugField({
      position: undefined,
      overrides: (row) => {
        for (const field of row.fields) {
          if (field.type === 'text' && field.name === 'slug') {
            field.label = 'Đường dẫn (slug)'
          }
          if (field.type === 'checkbox' && field.name === 'generateSlug') {
            field.label = 'Tự tạo đường dẫn'
            field.admin = {
              ...field.admin,
              description: 'Tự tạo đường dẫn từ tên chuyên mục khi lưu.',
            }
          }
        }
        return row
      },
    }),
  ],
}
