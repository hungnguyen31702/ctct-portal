import type { Block } from 'payload'

export const MediaBlock: Block = {
  slug: 'mediaBlock',
  labels: { singular: 'Đa phương tiện', plural: 'Đa phương tiện' },
  interfaceName: 'MediaBlock',
  fields: [
    {
      name: 'media',
      label: 'Tệp đa phương tiện',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
  ],
}
