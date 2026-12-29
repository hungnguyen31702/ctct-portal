import { staff } from '@/modules61/desk'
import { canReview } from '@/modules61/schema'
import { mailbox } from '@/mail36/server'
import { topics, states } from '@/mail36/shared'
import { randomUUID, randomBytes, createHash } from 'node:crypto'
import sharp from 'sharp'
const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' }
const reply = (o: unknown, status = 200) => Response.json(o, { headers, status })
const bad = (error: string, status = 400) => reply({ error }, status)
const digest = (s: string) => createHash('sha256').update(s).digest('hex')
const valid = (id: string) => /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id)
export async function GET(req: Request) {
  const { user } = await staff()
  if (!canReview(user)) return bad('Không có quyền truy cập.', 403)
  const pool = await mailbox()
  const id = new URL(req.url).searchParams.get('file')
  if (id) {
    if (!valid(id)) return bad('Mã không hợp lệ.')
    const row = (await pool.query('SELECT attachment,ext FROM mail283.letters WHERE id=$1', [id]))
      .rows[0]
    if (!row?.attachment) return bad('Không có tệp.', 404)
    return new Response(new Uint8Array(row.attachment), {
      headers: {
        ...headers,
        'Content-Type': 'application/octet-stream',
        'Content-Disposition':
          'attachment; filename="minh-hoa.' + (row.ext === 'pdf' ? 'pdf' : 'jpg') + '"',
        'Content-Security-Policy': "default-src 'none'; sandbox",
      },
    })
  }
  return reply(
    (
      await pool.query(
        'SELECT id,category,title,body,sender,contact,ext,status,office,heading,reply,private_reply,visible,revision,created,changed FROM mail283.letters ORDER BY created DESC',
      )
    ).rows,
  )
}
class InputError extends Error {}
export async function POST(req: Request) {
  if (
    req.headers.get('X-Hop-Thu') !== '1' ||
    (req.headers.get('sec-fetch-site') && req.headers.get('sec-fetch-site') !== 'same-origin')
  )
    return bad('Yêu cầu không hợp lệ.', 403)
  const size = Number(req.headers.get('content-length'))
  if (!size || size > 5 * 1024 * 1024 + 64000) return bad('Tệp tối đa 5 MB.', 413)
  try {
    const data = await req.formData()
    function field(k: string, max: number, required = false) {
      const v = String(data.get(k) || '').trim()
      if (v.length > max || v.includes('\0') || (required && !v))
        throw new InputError('Kiểm tra trường bắt buộc và độ dài nội dung.')
      return v
    }
    const op = field('op', 12)
    if (op === 'lookup') {
      const pool = await mailbox()
      const row = (
        await pool.query(
          'SELECT status,private_reply,changed FROM mail283.letters WHERE receipt=$1',
          [digest(field('code', 64, true))],
        )
      ).rows[0]
      return row ? reply(row) : bad('Không tìm thấy mã tra cứu.', 404)
    }
    if (op === 'send') {
      const category = field('category', 80, true),
        title = field('title', 180, true),
        body = field('body', 4000, true)
      if (!topics.includes(category)) return bad('Chọn lĩnh vực.')
      const sender = data.has('hidden') ? '' : field('sender', 100, true)
      const contact = data.has('direct') ? field('contact', 180, true) : ''
      const file = data.get('file')
      let ext = '',
        attachment: Buffer | null = null
      if (file instanceof File && file.size) {
        if (file.size > 5 * 1024 * 1024) return bad('Tệp tối đa 5 MB.', 413)
        const bytes = Buffer.from(await file.arrayBuffer())
        if (
          file.type === 'application/pdf' &&
          bytes.subarray(0, 5).toString() === '%PDF-' &&
          bytes.subarray(-2048).includes('%%EOF')
        ) {
          ext = 'pdf'
          attachment = bytes
        } else {
          try {
            const image = sharp(bytes, { limitInputPixels: 25000000 })
            if (!['png', 'jpeg'].includes((await image.metadata()).format))
              return bad('Chỉ nhận JPG, PNG hoặc PDF.')
            attachment = await image
              .rotate()
              .resize({ width: 2200, height: 2200, fit: 'inside', withoutEnlargement: true })
              .jpeg({ quality: 87 })
              .toBuffer()
            ext = 'jpg'
          } catch {
            return bad('Ảnh không hợp lệ. Chọn JPG, PNG hoặc PDF dưới 5 MB.')
          }
        }
      }
      const pool = await mailbox()
      const code = randomBytes(18).toString('hex')
      await pool.query(
        'INSERT INTO mail283.letters (id,receipt,category,title,body,sender,contact,ext,attachment) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
        [randomUUID(), digest(code), category, title, body, sender, contact, ext, attachment],
      )
      return reply({ code }, 201)
    }
    if (op !== 'edit') return bad('Thao tác không hợp lệ.')
    const { user } = await staff()
    if (!user || !canReview(user)) return bad('Không có quyền xử lý.', 403)
    const id = field('id', 36, true),
      status = Number(field('status', 1, true)),
      visible = data.has('visible')
    const heading = field('heading', 180, visible),
      answer = field('reply', 3000, visible),
      office = field('office', 120, visible),
      privateReply = field('private_reply', 3000)
    if (!valid(id) || !states[status]) return bad('Hồ sơ không hợp lệ.')
    if (visible && status < 2) return bad('Chỉ đăng nội dung đã tiếp thu hoặc giải đáp.')
    if (status === 3 && !privateReply && !visible)
      return bad('Nhập phản hồi riêng trước khi hoàn tất.')
    const pool = await mailbox()
    const result = await pool.query(
      'UPDATE mail283.letters SET status=$1,heading=$2,office=$3,reply=$4,private_reply=$5,visible=$6,handler=$7,revision=revision+1,changed=now() WHERE id=$8 AND revision=$9',
      [
        status,
        heading,
        office,
        answer,
        privateReply,
        visible,
        String(user.id),
        id,
        Number(field('revision', 10, true)),
      ],
    )
    return result.rowCount
      ? reply({ ok: true })
      : bad('Thư đã thay đổi. Hãy tải lại trước khi xử lý.', 409)
  } catch (err) {
    return err instanceof InputError
      ? bad(err.message)
      : bad('Chưa lưu được. Kiểm tra kết nối và thử lại.', 500)
  }
}
