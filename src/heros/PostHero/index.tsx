import type { Post } from '@/payload-types'
import { Media } from '@/components/Media'
import { formatAuthors } from '@/utilities/formatAuthors'
import Link from 'next/link'

export function PostHero({ post }: { post: Post }) {
  const { heroImage, populatedAuthors, publishedAt, title } = post
  const authors = populatedAuthors?.length ? formatAuthors(populatedAuthors) : ''
  return (
    <div className="ct-post">
      <Link href="/posts">← Tin tức</Link>
      <h1>{title}</h1>
      <div>
        {authors && <b>{authors}　</b>}
        {publishedAt && (
          <time dateTime={publishedAt}>
            {new Date(publishedAt).toLocaleDateString('vi-VN', {
              timeZone: 'Asia/Ho_Chi_Minh',
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            })}
          </time>
        )}
      </div>
      {heroImage && typeof heroImage === 'object' && (
        <Media resource={heroImage} priority size="(max-width: 840px) 100vw, 768px" />
      )}
    </div>
  )
}
