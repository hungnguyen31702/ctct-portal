import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { searchPlugin } from '@payloadcms/plugin-search'
import { Plugin } from 'payload'
import { revalidateRedirects } from '@/hooks/revalidateRedirects'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { searchFields } from '@/search/fieldOverrides'
import { beforeSyncWithSearch } from '@/search/beforeSync'

import { Page, Post } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'

const generateTitle: GenerateTitle<Post | Page> = ({ doc }) => {
  return doc?.title ? `${doc.title} | Payload Website Template` : 'Payload Website Template'
}

const generateURL: GenerateURL<Post | Page> = ({ doc }) => {
  const url = getServerSideURL()

  return doc?.slug ? `${url}/${doc.slug}` : url
}

export const plugins: Plugin[] = [
  redirectsPlugin({
    collections: ['pages', 'posts'],
    overrides: {
      labels: {
      singular: {
        vi: 'Chuyển hướng liên kết',
      },
      plural: {
        vi: 'Chuyển hướng liên kết',
      },
    },
    admin: {
      group: {
        vi: 'Tiện ích',
      },
    },
      // @ts-expect-error - This is a valid override, mapped fields don't resolve to the same type
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'from') {
            return {
              ...field,
              admin: {
                description: 'You will need to rebuild the website when changing this field.',
              },
            }
          }
          return field
        })
      },
      hooks: {
        afterChange: [revalidateRedirects],
      },
    },
  }),
  nestedDocsPlugin({
    collections: ['categories'],
    generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
  }),
  seoPlugin({
    generateTitle,
    generateURL,
  }),
 
formBuilderPlugin({
  fields: {
    payment: false,
  },

  // Quản lý biểu mẫu
  formOverrides: {
    labels: {
      singular: {
        vi: 'Biểu mẫu',
      },
      plural: {
        vi: 'Biểu mẫu',
      },
    },

    admin: {
      group: {
        vi: 'Tiện ích',
      },
    },

    fields: ({ defaultFields }) => {
      return defaultFields.map((field) => {
        if ('name' in field && field.name === 'confirmationMessage') {
          return {
            ...field,
            editor: lexicalEditor({
              features: ({ rootFeatures }) => {
                return [
                  ...rootFeatures,
                  FixedToolbarFeature(),
                  HeadingFeature({
                    enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'],
                  }),
                ]
              },
            }),
          }
        }

        return field
      })
    },
  },

  // Quản lý nội dung gửi từ biểu mẫu
  formSubmissionOverrides: {
    labels: {
      singular: {
        vi: 'Phản hồi biểu mẫu',
      },
      plural: {
        vi: 'Phản hồi biểu mẫu',
      },
    },

    admin: {
      group: {
        vi: 'Tiện ích',
      },
    },
  },
}),

// Quản lý kết quả tìm kiếm
searchPlugin({
  collections: ['posts'],
  beforeSync: beforeSyncWithSearch,

  searchOverrides: {
    labels: {
      singular: {
        vi: 'Kết quả tìm kiếm',
      },
      plural: {
        vi: 'Kết quả tìm kiếm',
      },
    },

    admin: {
      group: {
        vi: 'Tiện ích',
      },
    },

    fields: ({ defaultFields }) => {
      return [...defaultFields, ...searchFields]
    },
  },
}),
]