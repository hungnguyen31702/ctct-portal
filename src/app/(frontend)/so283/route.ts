import { staff } from '@/modules61/desk'
import { canReview } from '@/modules61/schema'
import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
export const dynamic = 'force-dynamic'
const dir = path.resolve('.ct27-local')
const file = path.join(dir, 'state.json')
type Data = Record<string, any>
function read(): Data {
  return fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8'))
    : { items: [], rooms: [], audit: [] }
}
function save(db: Data) {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 })
  const tmp = file + '.' + randomUUID()
  fs.writeFileSync(tmp, JSON.stringify(db), { mode: 0o600 })
  fs.renameSync(tmp, file)
}
function reply(value: unknown, status = 200) {
  return Response.json(value, { status, headers: { 'Cache-Control': 'private, no-store' } })
}
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams
  if (q.has('screen')) {
    const room = read().rooms.find((r: Data) => r.key === q.get('screen'))
    return room ? reply(room.slide) : reply(null, 404)
  }
  const { user } = await staff()
  const db = read()
  if (q.has('admin'))
    return user ? reply({ ...db, uid: user.id, review: canReview(user) }) : reply(null, 403)
  return reply({
    items: db.items.flatMap((r: Data) =>
      r.live
        ? [
            {
              ...r.live,
              review: undefined,
              sessions: undefined,
              related: db.items
                .filter((v: Data) => v.origin === r.id && v.live?.kind === 'sim')
                .map((v: Data) => ({ id: v.id, title: v.live.title })),
            },
          ]
        : [],
    ),
    staff: !!user,
  })
}
function check(d: Data) {
  if (!d || !['map', 'sim'].includes(d.kind) || typeof d.title !== 'string' || !d.title.trim())
    return false
  if (d.kind === 'map')
    return (
      ['Thanh Hóa', 'Nghệ An', 'Hà Tĩnh', 'Quảng Trị', 'Huế'].includes(d.place) &&
      [
        'Sân chơi',
        'Đường nông thôn',
        'Gia đình chính sách',
        'Môi trường',
        'Văn hóa',
        'Trường học',
        'Khắc phục thiên tai',
      ].includes(d.type) &&
      d.checks &&
      Object.keys(d.checks).every((m) => {
        const c = d.checks[m]
        return (
          ['3', '6', '12'].includes(m) &&
          c &&
          ['Duy trì tốt', 'Cần hỗ trợ', 'Đã khắc phục'].includes(c.status) &&
          typeof c.note === 'string' &&
          c.note.trim() &&
          /^20\d\d-\d\d-\d\d$/.test(c.date) &&
          Number.isFinite(Date.parse(c.date)) &&
          new Date(c.date).toISOString().startsWith(c.date) &&
          c.date >= d.date &&
          c.date <= new Date(Date.now() + 25200000).toISOString().slice(0, 10)
        )
      }) &&
      d.place &&
      /^20\d\d-\d\d-\d\d$/.test(d.date) &&
      Number.isFinite(Date.parse(d.date)) &&
      new Date(d.date).toISOString().startsWith(d.date) &&
      d.date <= new Date(Date.now() + 25200000).toISOString().slice(0, 10) &&
      d.result &&
      [d.before, d.after, d.video, d.voice, d.middle, d.post].every(
        (x) =>
          !x ||
          (typeof x === 'string' &&
            /^\/(?:api\/media\/file\/|media\/|posts\/|ct27\/)[^\\\s]+$/.test(x) &&
            !x.includes('..')),
      )
    )
  if (!Array.isArray(d.nodes) || !d.nodes.length || d.nodes.length > 50) return false
  const seen = new Set<number>()
  function walk(i: number): boolean {
    const n = d.nodes[i]
    if (
      !n ||
      !n.body ||
      !Array.isArray(n.options) ||
      !Number.isInteger(n.seconds) ||
      n.seconds < 5 ||
      n.seconds > 3600
    )
      return false
    if (seen.has(i)) return true
    seen.add(i)
    return n.options.every((o: Data) => o.text && Number.isInteger(o.to) && o.to > i && walk(o.to))
  }
  return (
    walk(0) &&
    seen.size === d.nodes.length &&
    d.nodes[0].options.length >= 2 &&
    d.nodes.filter((n: Data) => !n.options.length).length >= 2
  )
}
export async function POST(req: Request) {
  if (
    req.headers.get('x-ct27') !== '1' ||
    (req.headers.get('origin') &&
      new URL(req.headers.get('origin')!).host !== req.headers.get('host'))
  )
    return reply('Yêu cầu không hợp lệ', 403)
  const { user } = await staff()
  if (!user) return reply('Cần đăng nhập Payload', 403)
  const raw = await req.text()
  if (raw.length > 300000) return reply('Dữ liệu quá lớn', 413)
  const b = JSON.parse(raw),
    db = read(),
    uid = user.id
  let row = db.items.find((r: Data) => r.id === b.id)
  const conflict = () => reply('Bản ghi đã thay đổi. Tải lại trước khi sửa.', 409)
  if (b.op === 'room') {
    let room = db.rooms.find((x: Data) => x.key === b.key)
    if (!room) {
      if (b.key || !row?.live || row.live.kind !== 'sim') return conflict()
      room = {
        number: db.rooms.length + 1,
        key: randomUUID(),
        uid,
        id: b.id,
        version: row.live,
        events: [],
        rev: 0,
      }
      db.rooms.unshift(room)
    }
    if (room.uid !== uid || room.rev !== b.rev || room.closed) return conflict()
    room.rev++
    if (!b.slide || (!b.slide.end && !Array.isArray(b.slide.options))) return conflict()
    room.slide = b.slide
    room.events.push({ time: new Date().toISOString(), event: b.event, slide: b.slide })
    room.closed = !!b.closed
    save(db)
    return reply({ key: room.key, rev: room.rev })
  }
  if (b.op === 'store') {
    if (!check(b.data))
      return reply(
        'Kiểm tra tiêu đề, ngày, kết quả, đường dẫn hoặc nhánh. Cần các nút nối tiến, đủ đích, ít nhất hai kết thúc và thời gian 5–3600 giây.',
        400,
      )
    if (!b.id) {
      if (
        b.origin &&
        (!db.items.some((x: Data) => x.id === b.origin && x.live?.kind === 'map') ||
          b.data.kind !== 'sim')
      )
        return conflict()
      row = { id: randomUUID(), rev: 0, origin: b.origin || undefined }
      db.items.unshift(row)
    }
    if (!row || row.rev !== b.rev || row.status === 'pending') return conflict()
    if (row.data && row.data.kind !== b.data.kind) return conflict()
    row.data = {
      ...b.data,
      id: row.id,
      demo: !!(
        b.data.demo ||
        row.data?.demo ||
        db.items.find((v: Data) => v.id === row.origin)?.live?.demo
      ),
    }
    row.author = uid
    row.status = 'draft'
  } else {
    if (!row || row.rev !== b.rev) return conflict()
    if (b.op === 'submit' && row.status === 'draft') row.status = 'pending'
    else if (canReview(user) && row.status === 'pending' && b.op === 'publish' && b.checked) {
      row.live = row.data
      row.status = 'live'
    } else if (canReview(user) && row.status === 'pending' && b.op === 'reject' && b.note)
      row.status = 'draft'
    else if (canReview(user) && row.live && b.op === 'hide') {
      delete row.live
      row.status = 'draft'
    } else return reply('Kiểm tra quyền, trạng thái hoặc lý do trả lại', 403)
  }
  row.rev++
  row.note = b.note || ''
  db.audit.unshift({
    uid,
    id: row.id,
    rev: row.rev,
    op: b.op,
    time: new Date().toISOString(),
    note: row.note,
  })
  save(db)
  return reply({ id: row.id })
}
