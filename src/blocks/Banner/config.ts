import type { Block } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

export const Banner: Block = {
  slug: 'banner',
  labels: { singular: 'Thông báo', plural: 'Thông báo' },
  fields: [
    {
      name: 'style',
      label: 'Loại thông báo',
      type: 'select',
      defaultValue: 'info',
      options: [
        { label: 'Thông tin', value: 'info' },
        { label: 'Cảnh báo', value: 'warning' },
        { label: 'Lỗi', value: 'error' },
        { label: 'Thành công', value: 'success' },
      ],
      required: true,
    },
    {
      name: 'content',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
      label: false,
      required: true,
    },
  ],
  interfaceName: 'BannerBlock',
}
