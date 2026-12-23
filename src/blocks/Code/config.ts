import type { Block } from 'payload'

export const Code: Block = {
  slug: 'code',
  labels: { singular: 'Đoạn mã', plural: 'Đoạn mã' },
  interfaceName: 'CodeBlock',
  fields: [
    {
      name: 'language',
      label: 'Ngôn ngữ lập trình',
      type: 'select',
      defaultValue: 'typescript',
      options: [
        {
          label: 'TypeScript',
          value: 'typescript',
        },
        {
          label: 'JavaScript',
          value: 'javascript',
        },
        {
          label: 'CSS',
          value: 'css',
        },
      ],
    },
    {
      name: 'code',
      type: 'code',
      label: false,
      required: true,
    },
  ],
}
