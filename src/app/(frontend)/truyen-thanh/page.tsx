import { chapters } from '@/ctct/radio/chapters'
import { Station } from '@/ctct/radio/Station'
import { getEpisodes } from '@/ctct/radio/episodes'
import { directory, organize, themes } from '@/ctct/radio/directory'
import { Shelf } from '@/ctct/radio/Shelf'
import Link from 'next/link'
import { BookOpen } from 'lucide-react'
import { redirect } from 'next/navigation'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Truyền thanh nội bộ | Công tác chính trị' }
export default async function Radio({
  searchParams,
}: {
  searchParams: Promise<{ muc?: string; so?: string; giay?: string }>
}) {
  const { muc, so, giay } = await searchParams
  const entry = directory.find(([slug]) => slug === muc)
  if (muc && !entry) redirect('/truyen-thanh')
  const all = await getEpisodes()
  const index = organize(all)
  const selected = entry?.[0] || ''
  const base = index.get(selected) ?? all
  const counts = Object.fromEntries(Array.from(index, ([k, v]) => [k, v.length]))
  const active = base.find((e) => e.id === so)
  const cue =
    active?.single && giay ? chapters(active.script).find((c) => c.seconds === Number(giay)) : null
  const episodes = cue
    ? base.map((e) =>
        e === active ? { ...e, cue: cue.seconds, stamp: cue.stamp, segment: cue.title } : e,
      )
    : base
  return (
    <>
      <div className="ct-wrap">
        <Shelf counts={counts} selected={selected} total={all.length} />
        {entry && (
          <div className="tune283">
            <div>
              <h2>{entry[1]}</h2>
              <span>· {episodes.length} bản thu</span>
            </div>
            {themes.includes(entry) && (
              <Link href={'/posts?muc=' + selected}>
                <BookOpen size={17} />
                Đọc bài cùng chủ đề
              </Link>
            )}
          </div>
        )}
        {so && !active && <p role="status">Không tìm thấy bản thu được yêu cầu trong mục này.</p>}
        {!episodes.length && (
          <div className="empty283">
            Chưa có bản thu được xuất bản {entry ? 'trong mục này' : ''}.{' '}
            {entry && <Link href="/truyen-thanh">Xem tất cả bản thu →</Link>}
          </div>
        )}
      </div>
      {!!episodes.length && (
        <Station
          key={selected + ':' + (active?.id || '') + ':' + (giay || '')}
          episodes={episodes}
          initial={active?.id}
          channel={selected}
        />
      )}
    </>
  )
}
