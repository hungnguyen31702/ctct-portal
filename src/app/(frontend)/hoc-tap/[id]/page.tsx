import config from '@payload-config'
import { getPayload } from 'payload'
import { live } from '@/seven/data'
import { notFound } from 'next/navigation'
import Show from '@/seven/Show'
import Link from 'next/link'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Buổi học | Sổ tay số 283' }
export default async function Lesson({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[1-9]\d{0,9}$/.test(id) || Number(id) > 2147483647) notFound()
  const [d] = await live(await getPayload({ config }), Number(id))
  if (!d) notFound()
  const { source, post, exam, clip } = d.links
  return (
    <div className="wrap7 seven">
      <Link href="/hoc-tap">← Tất cả chuyên đề</Link>
      <div className="split7 study7">
        <section>
          <small>
            {d.subject} · {d.duration} phút
          </small>
          <h1>{d.title}</h1>
          <p>{d.goal}</p>
          <Link
            style={{
              display: 'block',
              background: '#74202c',
              color: 'white',
              padding: 16,
              marginBlock: 15,
              fontWeight: 700,
            }}
            href={'/hoc-tap/' + d.id + '/lop'}
          >
            Tổ chức thảo luận hai lượt →
          </Link>
          <Show title={d.title} slides={d.slides} audio={clip} exam={exam?.id} />
        </section>
        <aside>
          <h2>Học liệu liên kết</h2>
          {source && (
            <Link href={'/tai-lieu/' + source.id}>
              <small>Văn bản gốc · {source.code}</small>
              <h3>{source.title} ↗</h3>
            </Link>
          )}
          {post && (
            <Link href={'/posts/' + post.slug}>
              <small>Đọc thêm</small>
              <h3>{post.title} ↗</h3>
            </Link>
          )}
          {clip && (
            <div>
              <small>Bản thu</small>
              <audio controls preload="metadata" src={clip} />
            </div>
          )}
          {exam && (
            <Link href={'/kiem-tra?de=' + exam.id}>
              <small>Kiểm tra củng cố</small>
              <h3>{exam.title} →</h3>
            </Link>
          )}
        </aside>
      </div>
    </div>
  )
}
