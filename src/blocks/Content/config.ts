import type { Block, Field } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { link } from '@/fields/link'

const columnFields: Field[] = [
  {
    name: 'size',
    label: 'Độ rộng cột',
    type: 'select',
    defaultValue: 'oneThird',
    options: [
      {
        label: 'Một phần ba',
        value: 'oneThird',
      },
      {
        label: 'Một nửa',
        value: 'half',
      },
      {
        label: 'Hai phần ba',
        value: 'twoThirds',
      },
      {
        label: 'Toàn bộ chiều rộng',
        value: 'full',
      },
    ],
  },
  {
    name: 'richText',
    type: 'richText',
    editor: lexicalEditor({
      features: ({ rootFeatures }) => {
        return [
          ...rootFeatures,
          HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
          FixedToolbarFeature(),
          InlineToolbarFeature(),
        ]
      },
    }),
    label: false,
  },
  {
    name: 'enableLink',
    label: 'Thêm liên kết',
    type: 'checkbox',
  },
  link({
    overrides: {
      admin: {
        condition: (_data, siblingData) => {
          return Boolean(siblingData?.enableLink)
        },
      },
    },
  }),
]

export const Content: Block = {
  slug: 'content',
  labels: { singular: 'Nội dung theo cột', plural: 'Nội dung theo cột' },
  interfaceName: 'ContentBlock',
  fields: [
    {
      name: 'columns',
      label: 'Cột nội dung',
      labels: { singular: 'Cột', plural: 'Cột nội dung' },
      type: 'array',
      admin: {
        initCollapsed: true,
      },
      fields: columnFields,
    },
  ],
}
