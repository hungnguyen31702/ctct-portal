import { staff, current } from '@/modules61/desk'
import { isAdmin, canReview } from '@/modules61/schema'
import { mailbox } from '@/mail36/server'
import { getEpisodes } from '@/ctct/radio/episodes'
import { files } from '@/app/(frontend)/da-phuong-tien/catalog'
import { isAudio } from '@/ctct/radio/mp3'
import fs from 'node:fs'
import { examples } from './samples.json'
const dir = '.ct27-local/backups47',
  state = '.ct27-local/state.json'
function local() {
  return fs.existsSync(state) ? JSON.parse(fs.readFileSync(state, 'utf8')) : { items: [] }
}
type Row = {
  title: string
  date: string
  type: string
  status: string
  href: string
  sample?: boolean
}
export async function overview() {
  const { db, user } = await staff()
  if (!user || !canReview(user)) return null
  const admin = isAdmin(user)
  const [posts, papers, logs, tracks, letters, users] = await Promise.all([
    db.find({
      collection: 'posts',
      draft: true,
      pagination: false,
      depth: 1,
      select: { title: true, updatedAt: true, _status: true, content: true },
    }),
    db.find({
      collection: 'van-ban',
      draft: true,
      pagination: false,
      depth: 0,
      select: { title: true, updatedAt: true, _status: true },
    }),
    db.find({ collection: 'nhat-ky-duyet', sort: '-id', pagination: false, depth: 0 }),
    getEpisodes().catch(() => []),
    mailbox()
      .then((pool) =>
        pool.query(
          'SELECT title,created,status FROM mail283.letters WHERE status<2 ORDER BY created DESC',
        ),
      )
      .catch(() => null),
    admin
      ? db.find({ collection: 'users', pagination: false, depth: 0, select: { name: true } })
      : null,
  ])
  const rows: Row[] = [],
    index: { title: string; href: string }[] = []
  for (const d of [
    ...posts.docs.map((x) => ({
      ...x,
      source: 'posts',
      type: files(x.content?.root).some(isAudio) ? 'Truyền thanh' : 'Tin bài',
    })),
    ...papers.docs.map((x) => ({ ...x, source: 'van-ban', type: 'Văn bản' })),
  ]) {
    const href = '/admin/collections/' + d.source + '/' + d.id
    if (!d.title) continue
    index.push({ title: d.title, href })
    if (d._status !== 'draft') continue
    const action = current(logs.docs, d.source + '-' + d.id, d.updatedAt)?.action
    if (action === 'Gửi duyệt' || action === 'Phê duyệt')
      rows.push({
        title: d.title,
        date: d.updatedAt,
        type: d.type,
        status: action === 'Gửi duyệt' ? 'Chờ duyệt' : 'Chờ đăng',
        href: '/admin/kiem-duyet?loc=' + (action === 'Gửi duyệt' ? 2 : 3),
      })
  }
  for (const u of users?.docs || [])
    if (u.name) index.push({ title: u.name, href: '/admin/collections/users/' + u.id })
  for (const m of letters?.rows || [])
    rows.push({
      title: m.title,
      date: new Date(m.created).toISOString(),
      type: 'Hòm thư',
      status: m.status ? 'Đang xử lý' : 'Mới gửi',
      href: '/admin/kiem-duyet?ban=hop-thu',
    })
  const today = new Date(Date.now() + 25200000).toISOString().slice(0, 10)
  const records = local().items
  const desk = '/admin/kiem-duyet?ban=283'
  for (const r of records)
    if (r.status === 'pending' && r.data)
      rows.push({
        title: r.data.title,
        type: r.data.kind === 'map' ? 'Dân vận' : 'Thao trường',
        status: 'Chờ duyệt',
        href: desk,
        date: r.data.date || '',
      })
  const seen = new Set<string>()
  for (const d of [...records.map((r: any) => r.live), ...examples]) {
    if (!d?.title) continue
    if (!d.demo) index.push({ title: d.title, href: desk })
    if (d.kind !== 'map' || !d.date) continue
    if (d.demo) {
      const code = JSON.stringify([d.date, d.place, d.title, d.type])
      if (seen.has(code) && examples.some((x) => x === d)) continue
      seen.add(code)
    }
    if (
      [3, 6, 12].some((m) => {
        const a = new Date(d.date + 'T00:00Z'),
          day = a.getUTCDate()
        a.setUTCDate(1)
        a.setUTCMonth(a.getUTCMonth() + m)
        a.setUTCDate(
          Math.min(
            day,
            new Date(Date.UTC(a.getUTCFullYear(), a.getUTCMonth() + 1, 0)).getUTCDate(),
          ),
        )
        return !d.checks?.[m]?.status && today > a.toISOString().slice(0, 10)
      })
    )
      rows.push({
        title: d.title + ' · ' + d.place,
        type: 'Dân vận',
        status: 'Quá hạn',
        date: d.date,
        href: d.demo ? '/dan-van?id=' + encodeURIComponent(d.id) : desk,
        sample: !!d.demo,
      })
  }
  const backup =
    admin && fs.existsSync(dir)
      ? fs
          .readdirSync(dir)
          .filter((x) => /^\d{13}\.json$/.test(x))
          .sort()
          .pop()
      : undefined
  return {
    admin,
    name: user.name || 'Ban biên tập',
    rows: rows.sort((a, b) => b.date.localeCompare(a.date)),
    index,
    mail: !!letters,
    docs: papers.totalDocs,
    atlas: fs.existsSync('public/atlas33/base.js'),
    history: index.filter((x) => /tiểu đoàn 3|nguyễn viết xuân/i.test(x.title)).length,
    backup: backup ? Number(backup.split('.')[0]) : null,
    tracks: tracks.map(({ id, title, topics, src }) => ({ id, title, topics, src })),
  }
}
export async function saveSnapshot() {
  const { db, user } = await staff()
  if (!user || !isAdmin(user)) throw Error('Không đủ quyền')
  const now = Date.now(),
    file = dir + '/' + now
  const data: Record<string, unknown> = { created: now, items: local().items }
  for (const collection of ['posts', 'van-ban', 'chuyen-de', 'media'] as const)
    data[collection] = (
      await db.find({ collection, depth: 0, pagination: false, draft: collection !== 'media' })
    ).docs
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 })
  fs.writeFileSync(file + '.tmp', JSON.stringify(data), { flag: 'wx', mode: 0o600 })
  fs.renameSync(file + '.tmp', file + '.json')
  return now
}
