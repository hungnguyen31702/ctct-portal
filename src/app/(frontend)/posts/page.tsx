import {Label} from '@/edition32/Label'
import type { Metadata } from 'next/types'

import { Media } from '@/components/Media'
import { focus } from '@/ctct/focus'
import { Filter } from './Filter'
import { Headphones, Clock3, ArrowRight } from 'lucide-react'
import { newsWhere, groups, sections } from '@/ctct/sections'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import './news.css'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import PageClient from './page.client'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Tin và bài | Lữ đoàn 283' }
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ muc?: string; trang?: string }>
}) {
  const params = await searchParams
  const tabs = [...groups.filter((g) => g[0] !== 'radio'), ['tat-ca', 'Tất cả bài viết']]
  const [key, label] = tabs.find((g) => g[0] === params.muc) || tabs[0]
  const page = /^[1-9]\d{0,4}$/.test(params.trang || '') ? Number(params.trang) : 1
  const payload = await getPayload({ config: configPromise })
  const { byKey } = await sections(payload)
  const url = (n: number) => '/posts?muc=' + key + '&trang=' + n
  const posts = await payload.find({
    collection: 'posts',
    depth: 1,
    sort: ['-publishedAt', '-createdAt'],
    limit: 12,
    page,
    draft: false,
    where: await newsWhere(payload, key === 'tat-ca' ? undefined : byKey[key]),
    overrideAccess: false,
    select: {
      title: true,
      slug: true,
      categories: true,
      meta: true,
      heroImage: true,
      publishedAt: true,
      createdAt: true,
    },
  })

  if (page > 1 && page > posts.totalPages) redirect(url(1))
  const extras =
    key === 'tat-ca'
      ? []
      : (
          await payload.find({
            collection: 'posts',
            depth: 1,
            limit: 5,
            draft: false,
            overrideAccess: false,
            sort: ['-publishedAt', '-createdAt'],
            where: {
              and: [
                await newsWhere(payload),
                ...(posts.docs.length ? [{ id: { not_in: posts.docs.map((p) => p.id) } }] : []),
              ],
            },
            select: {
              title: true,
              slug: true,
              categories: true,
              meta: true,
              heroImage: true,
              publishedAt: true,
              createdAt: true,
            },
          })
        ).docs
  const date = new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Asia/Ho_Chi_Minh',
  })
  function story(p: (typeof posts.docs)[number], type: string) {
    const pic = p.heroImage || p.meta?.image
    const category = p.categories?.find((c) => typeof c === 'object')
    const when = p.publishedAt || p.createdAt
    const intro = p.meta?.description?.trim()
    return (
      <Link
        href={'/posts/' + p.slug}
        key={p.id}
        className={
          'story283 ' +
          type +
          (pic && typeof pic === 'object' && pic.height && pic.width && pic.height > pic.width
            ? ' upright283'
            : '')
        }
      >
        <div className="picture283" style={focus(pic)}>
          {pic && typeof pic === 'object' && pic.mimeType?.startsWith('image/') && (
            <Media
              resource={pic}
              fill
              priority={type === 'major'}
              size={type === 'major' ? '820px' : '260px'}
            />
          )}
        </div>
        <div className="copy283">
          <div className="meta283">
            {(type === 'brief' || key === 'tat-ca') && category && typeof category === 'object' && (
              <strong>{category.title}</strong>
            )}
            {type !== 'brief' && when && (
              <time dateTime={when}>
                <Clock3 size={14} />
                {date.format(new Date(when))}
              </time>
            )}
          </div>
          <h3><Label text={p.title}/></h3>
          {type !== 'brief' && intro && !p.title.toLowerCase().includes(intro.toLowerCase()) && (
            <p>{intro}</p>
          )}
        </div>
      </Link>
    )
  }
  return (
    <div className="ct-wrap paper283">
      <PageClient />
      <header>
        <h1>{label}</h1>
        <div className="listen283">
          <Link
            prefetch={false}
            href={key === 'tat-ca' ? '/truyen-thanh' : '/truyen-thanh?muc=' + key}
          >
            <Headphones size={17} />
            {key === 'tat-ca' ? 'Truyền thanh' : 'Nghe cùng chủ đề'}
          </Link>
          <Filter value={key} tabs={tabs} />
        </div>
      </header>
      <div className={'spread283 ' + (!extras.length ? 'wide283' : '')}>
        <section aria-label={label}>
          {!posts.docs.length && (
            <p>
              Chưa có bài trong mục này. <Link href="/posts?muc=tat-ca">Xem tất cả bài viết →</Link>
            </p>
          )}
          {posts.docs.map((p, i) => story(p, i === 0 ? 'major' : 'minor'))}
          {posts.totalPages > 1 && (
            <nav className="ct-pager">
              {page > 1 && <Link href={url(page - 1)}>← Trước</Link>} Trang {page} /{' '}
              {posts.totalPages} {posts.hasNextPage && <Link href={url(page + 1)}>Tiếp →</Link>}
            </nav>
          )}
        </section>
        {!!extras.length && (
          <aside>
            <header>
              <h2>Tin khác</h2>
              <Link href="/posts?muc=tat-ca">
                Xem tất cả <ArrowRight size={15} />
              </Link>
            </header>
            {extras.map((p) => story(p, 'brief'))}
          </aside>
        )}
      </div>
    </div>
  )
}
