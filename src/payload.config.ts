import { Topic } from './seven/topic'
import { guard,modules61,adminOnly,tools65 } from './modules61/schema'
import { VanBan } from './collections/VanBan'
import { postgresAdapter } from '@payloadcms/db-postgres'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Users } from './collections/Users'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'
import { vi } from '@payloadcms/translations/languages/vi'
//add update 20/12/2020

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
// ============================================
// CENTRALIZED VIETNAMESE ADMIN TRANSLATIONS UPDATE 20/12/2026
// ============================================

const collectionTranslations = {
  pages: {
    singular: 'Trang nội dung',
    plural: 'Trang nội dung',
    group: 'Quản lý nội dung',
  },
  posts: {
    singular: 'Bài viết',
    plural: 'Tin tức và bài viết',
    group: 'Quản lý nội dung',
  },
  media: {
    singular: 'Tệp đa phương tiện',
    plural: 'Thư viện hình ảnh và tệp',
    group: 'Thư viện',
  },
  categories: {
    singular: 'Chuyên mục',
    plural: 'Chuyên mục',
    group: 'Quản lý nội dung',
  },
  users: {
    singular: 'Người dùng',
    plural: 'Người dùng',
    group: 'Quản trị hệ thống',
  },
} as const

const localizedCollections = [
  Pages,
  Posts,
  Media,
  Categories,
  Users,
].map((collection) => {
  const translation =
    collectionTranslations[
      collection.slug as keyof typeof collectionTranslations
    ]

  if (!translation) return collection

  return {
    ...collection,

    labels: {
      singular: { vi: translation.singular },
      plural: { vi: translation.plural },
    },

    admin: {
      ...collection.admin,
      group: {
        vi: translation.group,
      },
    },
  }
})

// ============================================
// GLOBALS TRANSLATIONS
// ============================================

const localizedGlobals = [
  {
    ...Header,
    label: {
      vi: 'Đầu trang',
    },
    admin: {
      ...Header.admin,
      group: {
        vi: 'Cấu hình website',
      },
    },
  },
  {
    ...Footer,
    label: {
      vi: 'Chân trang',
    },
    admin: {
      ...Footer.admin,
      group: {
        vi: 'Cấu hình website',
      },
    },
  },
]
// UPDATE 20/12/2026
export default buildConfig({
  i18n: {
    fallbackLanguage: 'vi',
    translations: {
      vi: {
        general: {
          collections: 'Danh mục quản lý',
          dashboard: 'Tổng quan',
          globals: 'Cấu hình chung',
        },
        fields: {
          block: 'Khối nội dung',
          blocks: 'Các khối nội dung',
          blockType: 'Loại khối',
        },
      },
    },
    supportedLanguages: {
      vi,
    },
  },
  admin: {
    avatar: "default",
    components: {
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeLogin: ['@/components/BeforeLogin'],
      // The `BeforeDashboard` component renders the 'welcome' block that you see after logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeNavLinks:["@/modules61/Panel#Nav65"],
      views:{dashboard:{Component:"@/components/BeforeDashboard"},review65:{Component:"@/modules61/Panel#Review65",path:"/kiem-duyet"},reports65:{Component:"@/modules61/Panel#Report65",path:"/bao-cao"}},
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Điện thoại',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Máy tính bảng',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Máy tính',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  // collections: [Pages, Posts, Media, Categories, Users],
  collections: [...[...localizedCollections, VanBan, Topic].map(guard), ...modules61],
  cors: [getServerSideURL()].filter(Boolean),
  // globals: [Header, Footer],
  globals: localizedGlobals.map(g=>({...g,access:{...g.access,update:adminOnly}})),
  plugins:[...plugins,tools65],
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})
