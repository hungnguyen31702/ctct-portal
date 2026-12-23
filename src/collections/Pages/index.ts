import { vietnameseSlug } from '@/ctct/vietnamese'
import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { Archive } from '../../blocks/ArchiveBlock/config'
import { CallToAction } from '../../blocks/CallToAction/config'
import { Content } from '../../blocks/Content/config'
import { FormBlock } from '../../blocks/Form/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import { hero } from '@/heros/config'
import { slugField } from 'payload'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateDelete, revalidatePage } from './hooks/revalidatePage'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

export const Pages: CollectionConfig<'pages'> = {
  slug: 'pages',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  // This config controls what's populated by default when a page is referenced
  // https://payloadcms.com/docs/queries/select#defaultpopulate-collection-config-property
  // Type safe if the collection slug generic is passed to `CollectionConfig` - `CollectionConfig<'pages'>
  defaultPopulate: {
    title: true,
    slug: true,
  },
  admin: {
    defaultColumns: ['title', 'slug', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'pages',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'pages',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      label: 'Tiêu đề trang',
      type: 'text',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [hero],
          label: 'Phần nổi bật đầu trang',
        },
        {
          fields: [
            {
              name: 'layout',
              label: 'Bố cục trang',
              type: 'blocks',
              blocks: [CallToAction, Content, MediaBlock, Archive, FormBlock],
              required: true,
              admin: {
                initCollapsed: true,
              },
            },
          ],
          label: 'Nội dung',
        },
        {
          name: 'meta',
          label: 'Tối ưu tìm kiếm (SEO)',
          fields: [
            OverviewField({
              overrides: { label: 'Tổng quan' },
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              overrides: { label: 'Tiêu đề SEO' },
              hasGenerateFn: true,
            }),
            MetaImageField({
              overrides: { label: 'Ảnh chia sẻ' },
              relationTo: 'media',
            }),

            MetaDescriptionField({ overrides: { label: 'Mô tả SEO' } }),
            PreviewField({
              overrides: { label: 'Xem trước' },
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'publishedAt',
      label: 'Ngày giờ xuất bản',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    slugField({
      slugify: vietnameseSlug,
      overrides: (row) => {
        for (const field of row.fields) {
          if (field.type === 'text' && field.name === 'slug') {
            field.label = 'Đường dẫn (slug)'
          }
          if (field.type === 'checkbox' && field.name === 'generateSlug') {
            field.label = 'Tự tạo đường dẫn'
            field.admin = {
              ...field.admin,
              description: 'Tự tạo đường dẫn từ tiêu đề khi lưu hoặc tự động lưu trang.',
            }
          }
        }
        return row
      },
    }),
  ],
  hooks: {
    afterChange: [revalidatePage],
    beforeChange: [populatePublishedAt],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 100, // We set this interval for optimal live preview
      },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
