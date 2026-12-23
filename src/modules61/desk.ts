import {
  getPayload,
  createLocalReq,
  initTransaction,
  commitTransaction,
  killTransaction,
} from 'payload'
import config from '@payload-config'
import { headers } from 'next/headers'
import { canReview, publishPermit } from './schema'
import { getEpisodes } from '@/ctct/radio/episodes'
import type { User, NhatKyDuyet } from '@/payload-types'
export async function staff() {
  const db = await getPayload({ config })
  const { user } = await db.auth({ headers: await headers() })
  return { db, user }
}
export const actions = ['Gửi duyệt', 'Phê duyệt', 'Trả bài', 'Xuất bản']
export function choices(previous: string, reviewer: boolean) {
  if (previous === 'Gửi duyệt') return reviewer ? [1, 2] : []
  if (previous === 'Phê duyệt') return reviewer ? [3, 2] : []
  return [0]
}
export type Source = 'posts' | 'van-ban'
export async function decide(f: FormData, user: User) {
  const db = await getPayload({ config })
  const collection = f.get('collection'),
    id = Number(f.get('id')),
    step = Number(f.get('step')),
    note = String(f.get('note') || '')
      .trim()
      .slice(0, 800)
  if (
    !['posts', 'van-ban'].includes(String(collection)) ||
    !id ||
    !Number.isInteger(step) ||
    (step === 2 && !note)
  )
    return false
  const source = collection as Source
  const req = await createLocalReq({ user: { ...user, collection: 'users' } }, db)
  await initTransaction(req)
  try {
    const d = await db.findByID({ collection: source, id, draft: true, depth: 0, req })
    const target = source + '-' + id
    const last = (
      await db.find({
        collection: 'nhat-ky-duyet',
        where: { target: { equals: target } },
        limit: 1,
        sort: '-id',
        req,
      })
    ).docs[0]
    const prev = last?.revision === d.updatedAt ? last?.action : ''
    if (
      !d.title ||
      d._status !== 'draft' ||
      f.get('rev') !== d.updatedAt ||
      !choices(prev || '', canReview(user.id)).includes(step)
    ) {
      await killTransaction(req)
      return false
    }
    await db.create({
      collection: 'nhat-ky-duyet',
      req,
      data: {
        target,
        revision: d.updatedAt,
        title: d.title,
        action: actions[step],
        actor: user.name || user.email,
        note,
        transition: target + '-' + (last?.id || 0),
      },
    })
    if (step === 3) {
      const { id: ignored, createdAt, updatedAt, ...body } = d
      await db.update({
        collection: source,
        id,
        req,
        context: { ct61: publishPermit },
        data: { ...body, _status: 'published' },
        draft: false,
      })
    }
    await commitTransaction(req)
    return true
  } catch (e) {
    await killTransaction(req)
    throw e
  }
}
export async function stats() {
  const db = await getPayload({ config })
  const [posts, docs, media, users, radio, tests] = await Promise.all([
    db.count({ collection: 'posts', where: { _status: { equals: 'published' } } }),
    db.count({ collection: 'van-ban', where: { _status: { equals: 'published' } } }),
    db.count({ collection: 'media' }),
    db.count({ collection: 'users' }),
    getEpisodes(),
    db.find({ collection: 'luot-thi', pagination: false, depth: 0, sort: '-id' }),
  ])
  const groups = new Map<number, { title: string; count: number; passed: number; sum: number }>()
  for (const t of tests.docs) {
    const g = groups.get(t.exam!) || { title: t.title, count: 0, passed: 0, sum: 0 }
    g.count++
    g.passed += Number(t.passed)
    g.sum += t.percent || 0
    groups.set(t.exam!, g)
  }
  return {
    metrics: [
      ['Bài đã đăng', posts.totalDocs],
      ['Văn bản đã đăng', docs.totalDocs],
      ['Tệp Media', media.totalDocs],
      ['Tài khoản', users.totalDocs],
      ['Truyền thanh', radio.length],
      ['Lượt thi', tests.totalDocs],
    ],
    rows: Array.from(groups, ([id, g]) => [
      id,
      g.title,
      g.count,
      g.passed,
      ((100 * g.passed) / g.count).toFixed(1),
      (g.sum / g.count).toFixed(1),
    ]),
  }
}
export const headings = ['Mã', 'Đề kiểm tra', 'Lượt thi', 'Đạt', 'Tỷ lệ đạt (%)', 'Điểm TB (%)']
export function current(log: NhatKyDuyet[], key: string, rev: string) {
  return log.find((l) => l.target === key && l.revision === rev)
}
