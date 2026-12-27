import {Label} from '@/edition32/Label'
import type { Metadata } from 'next'

import { RelatedPosts } from '@/blocks/RelatedPosts/Component'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import RichText from '@/components/RichText'

import type { Post } from '@/payload-types'

import { Reader } from './Reader'
import Link from 'next/link'
import { Media } from '@/components/Media'
import { sections } from '@/ctct/sections'
import { CalendarDays, UserRound, ChevronRight } from 'lucide-react'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const posts = await payload.find({
    collection: 'posts',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  const params = posts.docs.map(({ slug }) => {
    return { slug }
  })

  return params
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Post({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = '/posts/' + decodedSlug
  const post = await queryPostBySlug({ slug: decodedSlug })

  if (!post) return <PayloadRedirects url={url} />

  const { byKey } = await sections(await getPayload({ config: configPromise }))
  const cats = (post.categories || []).filter((c) => typeof c === 'object')
  const radio = (post.categories || []).some((c) =>
    byKey.radio.includes(typeof c === 'object' ? c.id : c),
  )
  const group = ['tin-don-vi', 'giao-duc-chinh-tri', 'phap-luat', 'guong-dien-hinh'].find((k) =>
    cats.some((c) => byKey[k].includes(c.id)),
  )
  const href = radio ? '/truyen-thanh' : '/posts?muc=' + (group || 'tat-ca')
  const authors = post.populatedAuthors
    ?.map((a) => a.name)
    .filter(Boolean)
    .join(', ')
  const related = post.relatedPosts?.filter((p): p is Post => typeof p === 'object' && p.id !== post.id)
  const preview = draft || post._status === 'draft'
  return (
    <article className="edition283">
      <PageClient />
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}
      <nav aria-label="Đường dẫn">
        <Link href="/">Trang chủ</Link>
        <ChevronRight size={15} />
        <Link href={href}>
          {radio
            ? 'Truyền thanh nội bộ'
            : cats.find((c) => group && byKey[group].includes(c.id))?.title || 'Tin và bài'}
        </Link>
      </nav>
      <Reader key={post.id} preview={preview}>
        <div className="print283">LỮ ĐOÀN PPK 283 · CÔNG TÁC CHÍNH TRỊ</div>
        {preview && <strong>BẢN XEM TRƯỚC</strong>}
        <h1><Label text={post.title}/></h1>
        <div className="byline283">
          {post.publishedAt && (
            <time dateTime={post.publishedAt}>
              <CalendarDays size={16} />
              {new Date(post.publishedAt).toLocaleString('vi-VN', {
                timeZone: 'Asia/Ho_Chi_Minh',
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              })}
            </time>
          )}
          {authors && (
            <span>
              <UserRound size={16} />
              {authors}
            </span>
          )}
        </div>
        {post.heroImage &&
          typeof post.heroImage === 'object' &&
          post.heroImage.mimeType?.startsWith('image/') && (
            <figure>
              <Media resource={post.heroImage} priority size="800px" />
              {post.heroImage.caption && (
                <figcaption>
                  <RichText
                    data={post.heroImage.caption}
                    enableGutter={false}
                    enableProse={false}
                  />
                </figcaption>
              )}
            </figure>
          )}
        <RichText className="body283" data={post.content} enableGutter={false} />
      </Reader>
      {!!related?.length && (
        <aside>
          <h2>Bài viết liên quan</h2>
          <RelatedPosts docs={related} />
        </aside>
      )}
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const post = await queryPostBySlug({ slug: decodedSlug })

  return generateMeta({ doc: post })
}

const queryPostBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'posts',
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
