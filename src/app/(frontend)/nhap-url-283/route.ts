import { staff } from '@/modules61/desk'
import { POST as store27 } from '../so283/route'
import { plainText } from '@/ctct/vietnamese'
import { readURL, clean, identity, hash, extension, formats, extract } from '@/import29/read'
import { createLocalReq, initTransaction, commitTransaction, killTransaction } from 'payload'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const root = path.resolve('.ct27-local/import29')
const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'private,no-store' } })
const dateOK = (d: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d) &&
  Number.isFinite(Date.parse(d)) &&
  new Date(d).toISOString().startsWith(d)
function text(value: unknown, max = 300) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}
const basic = { format: '', indent: 0, direction: null, version: 1 }
const leaf = (t: string) => ({
  type: 'text',
  text: t,
  mode: 'normal',
  detail: 0,
  style: '',
  format: 0,
  version: 1,
})
const para = (s: string) => ({
  ...basic,
  type: 'paragraph',
  textFormat: 0,
  textStyle: '',
  children: [leaf(s)],
})
function content(s: string, url: string, media?: number) {
  const children: any[] = s
    .split(/\n+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 500)
    .map(para)
  if (media)
    children.unshift({
      type: 'block',
      version: 2,
      format: '',
      fields: { blockType: 'mediaBlock', media },
    })
  children.push({
    ...basic,
    type: 'paragraph',
    children: [
      {
        ...basic,
        type: 'link',
        fields: { linkType: 'custom', newTab: true, url },
        children: [leaf('Nguồn · ' + new URL(url).hostname)],
      },
    ],
  })
  return { root: { ...basic, type: 'root', children } }
}
const entry = (slug: string, id: number | string) => '/admin/collections/' + slug + '/' + id
function invalid(s: string): never {
  throw new Error(s)
}
const busy = new Set<string>()
export async function POST(request: Request) {
  if (
    request.headers.get('x-import283') !== '1' ||
    !request.headers.get('origin') ||
    new URL(request.headers.get('origin')!).host !== request.headers.get('host')
  )
    return reply({ error: 'Sai nguồn yêu cầu.' }, 403)
  const { user, db } = await staff()
  if (!user) return reply({ error: 'Đăng nhập Payload trước.' }, 403)
  const uid = String(user.id)
  let locked = false,
    lock = ''
  try {
    if (Number(request.headers.get('content-length')) > 34 * 1024 * 1024) invalid('Tệp quá lớn.')
    const form = request.headers.get('content-type')?.includes('multipart/form-data')
      ? await request.formData()
      : null
    const raw = form ? String(form.get('data')) : await request.text()
    const offline = form?.get('local')
    if (raw.length > 180000) invalid('Dữ liệu quá dài.')
    const b = JSON.parse(raw)
    if (b.op === 'list') {
      const c = await db.find({
        collection: 'categories',
        pagination: false,
        depth: 0,
        user,
        overrideAccess: false,
      })
      const docs = await db.find({
        collection: 'van-ban',
        pagination: false,
        depth: 0,
        select: { title: true },
        user,
        overrideAccess: false,
        where: { _status: { equals: 'published' } },
      })
      return reply({
        categories: c.docs.map(({ id, title }) => ({ id, title })),
        docs: docs.docs.map(({ id, title }) => ({ id, title })),
      })
    }
    if (busy.has(uid)) return reply({ error: 'Tài khoản đang xử lý URL khác.' }, 429)
    busy.add(uid)
    locked = true
    const url = identity(b.url),
      source = clean(b.url).href,
      kind = String(b.kind)
    if (
      ![
        'post',
        'link',
        'event',
        'file',
        'media',
        'quiz',
        'questions',
        'map',
        'sim',
        'lesson',
      ].includes(kind)
    )
      invalid('Kiểu không hợp lệ.')
    const direct = ['file', 'media'].includes(kind)
    if ((direct || b.full) && b.permit !== true) invalid('Xác nhận quyền sử dụng tư liệu trước.')
    const group = ['post', 'event', 'link'].includes(kind) ? 'post' : kind
    const key = hash(group + '|' + url)
    const dest = path.join(root, key + '.json')
    if (fs.existsSync(dest))
      return reply({ duplicate: true, ...JSON.parse(fs.readFileSync(dest, 'utf8')) })
    const load = async (binary: boolean) => {
      if (!(offline instanceof File)) return readURL(source, binary)
      if (offline.size > (binary ? 32 : 2) * 1024 * 1024) invalid('Tệp vượt giới hạn.')
      return { data: Buffer.from(await offline.arrayBuffer()), type: offline.type, url: source }
    }
    if (b.op === 'preview') {
      const u = new URL(url)
      const hint = decodeURIComponent(u.pathname.split('/').pop() || u.hostname)
        .replace(/[-_]+/g, ' ')
        .slice(0, 180)
      if (kind === 'link') return reply({ title: hint, body: '', summary: '' })
      const r = await load(direct)
      if (direct) {
        const ext = extension(r.data, r.url)
        return reply({
          title: hint.replace(/\.[a-z0-9]+$/i, ''),
          ext,
          bytes: r.data.length,
          digest: hash(r.data),
          agency: '',
          subject: '',
          docKind: 'Khác',
        })
      }
      const txt = r.data.toString('utf8')
      if (['quiz', 'questions'].includes(kind)) {
        const data = JSON.parse(txt.replace(/^\uFEFF/, ''))
        return reply({
          title: text(data.title) || hint,
          body: JSON.stringify(data.questions || data, null, 2),
          subject: text(data.topic),
          pass: 70,
        })
      }
      if (kind === 'sim' && txt.trimStart().startsWith('{')) {
        const d = JSON.parse(txt)
        return reply({ title: text(d.title) || hint, body: JSON.stringify(d.nodes || [], null, 2) })
      }
      const article = extract(txt, r.url, !!b.full)
      if (kind === 'sim')
        article.body = JSON.stringify(
          [
            {
              body: article.body,
              seconds: 90,
              options: [
                { text: '', to: 1 },
                { text: '', to: 2 },
              ],
            },
            { body: '', seconds: 90, options: [] },
            { body: '', seconds: 90, options: [] },
          ],
          null,
          2,
        )
      return reply(article)
    }
    if (b.op !== 'save' || b.permit !== true) invalid('Cần xác nhận trước khi lưu.')
    fs.mkdirSync(root, { recursive: true, mode: 0o700 })
    const l = dest + '.lock'
    try {
      fs.mkdirSync(l)
    } catch {
      invalid('URL đang được lưu.')
    }
    lock = l
    if (fs.existsSync(dest))
      return reply({ duplicate: true, ...JSON.parse(fs.readFileSync(dest, 'utf8')) })
    const title = text(b.title, 200) || invalid('Thiếu tiêu đề.')
    const body = text(b.body, 90000),
      summary = text(b.summary, 450),
      subject = text(b.subject, 70),
      date = text(b.when, 10)
    if (date && !dateOK(date)) invalid('Ngày không hợp lệ.')
    let target = '',
      mediaID: number | undefined
    if (kind === 'sim' || kind === 'map') {
      let data: any
      if (kind === 'sim') {
        const ns = JSON.parse(body)
        if (!Array.isArray(ns) || !ns.length || ns.length > 50) invalid('Cần 1–50 nút.')
        data = {
          kind,
          title,
          nodes: ns.map((n) => ({
            body: text(n.body, 3000),
            seconds: Number(n.seconds || 90),
            hint: text(n.hint),
            inject: text(n.inject),
            options: n.options.map((o: any) => ({ text: text(o.text), to: Number(o.to) })),
          })),
        }
      } else {
        if (!body || !date || !text(b.result))
          invalid('Bổ sung ngày hoàn thành, công việc và kết quả.')
        data = {
          kind,
          title,
          date,
          body,
          place: text(b.place),
          type: text(b.activity),
          result: text(b.result, 1500),
          lesson: text(b.lesson, 1500),
          checks: {},
        }
      }
      const result = await store27(
        new Request(request.url, {
          method: 'POST',
          headers: {
            host: request.headers.get('host')!,
            origin: request.headers.get('origin')!,
            'x-ct27': '1',
          },
          body: JSON.stringify({
            op: 'store',
            rev: 0,
            data: { ...data, importSource: url, demo: !!b.demo },
          }),
        }),
      )
      if (!result.ok) invalid(String(await result.json()))
      target = '/admin/kiem-duyet?ban=283'
    } else {
      let file: any,
        ext = ''
      const cover = group === 'post' && kind !== 'link' && text(b.cover, 2000)
      if (direct || cover) {
        const r = cover ? await readURL(cover, true) : await load(true)
        ext = extension(r.data, r.url)
        if (cover && !formats[ext].startsWith('image/'))
          invalid('Ảnh đại diện cần đường dẫn trực tiếp JPG, PNG hoặc WebP.')
        if (!cover && hash(r.data) !== b.digest) invalid('Tệp đã thay đổi. Xem trước lại.')
        if (
          ['pdf', 'docx'].includes(ext) &&
          kind === 'file' &&
          (!date || !text(b.agency) || !subject)
        )
          invalid('Điền ngày ban hành, cơ quan và chủ đề.')
        const bytes = formats[ext].startsWith('image/')
          ? await sharp(r.data, { limitInputPixels: 40000000 }).rotate().toBuffer()
          : r.data
        file = {
          data: bytes,
          name: 'url283-' + hash(r.data).slice(0, 32) + '.' + ext,
          size: bytes.length,
          mimetype: formats[ext],
        }
      }
      const req = await createLocalReq({ user: { ...user, collection: 'users' } }, db)
      await initTransaction(req)
      const create = async (collection: string, data: any, draft = false, f?: any) =>
        db.create({
          collection,
          data,
          draft,
          req,
          overrideAccess: false,
          depth: 0,
          ...(f ? { file: f } : {}),
        } as any) as Promise<any>
      try {
        if (file) {
          const found = (
            await db.find({
              collection: 'media',
              req,
              overrideAccess: false,
              depth: 0,
              limit: 1,
              where: { filename: { equals: file.name } },
            })
          ).docs[0]
          mediaID = Number((found || (await create('media', { alt: title }, false, file))).id)
        }
        if (kind === 'media') target = entry('media', mediaID!)
        else if (['pdf', 'docx'].includes(ext)) {
          const doc = await create(
            'van-ban',
            {
              title,
              kind: text(b.docKind),
              issued: date + 'T05:00:00.000Z',
              agency: text(b.agency, 180),
              subject,
              code: text(b.code, 100),
              file: mediaID,
              summary: [summary, 'Nguồn ' + url].join('\n'),
              _status: 'draft',
            },
            true,
          )
          target = entry('van-ban', doc.id)
        } else if (kind === 'quiz' || kind === 'questions') {
          const questions = JSON.parse(body)
          if (!subject || !Array.isArray(questions) || !questions.length || questions.length > 100)
            invalid('Cần chủ đề và 1–100 câu hỏi.')
          const ids = []
          for (const q of questions) {
            if (
              !text(q.title) ||
              !Array.isArray(q.options) ||
              q.options.length !== 4 ||
              q.options.some((x: any) => !text(x)) ||
              !['A', 'B', 'C', 'D'].includes(q.answer)
            )
              invalid('Kiểm tra câu hỏi, bốn lựa chọn và đáp án A–D.')
            const [optA, optB, optC, optD] = q.options.map((x: any) => text(x, 800))
            ids.push(
              (
                await create('cau-hoi', {
                  title: text(q.title, 1500),
                  topic: subject,
                  optA,
                  optB,
                  optC,
                  optD,
                  answer: q.answer,
                })
              ).id,
            )
          }
          target = '/admin/collections/cau-hoi'
          if (kind === 'quiz')
            target = entry(
              'de-thi',
              (
                await create('de-thi', {
                  title,
                  questions: ids,
                  pass: Number(b.pass),
                  active: false,
                })
              ).id,
            )
        } else if (kind === 'lesson') {
          if (!subject || !b.doc || !body) invalid('Chọn văn bản đã xuất bản, chủ đề và nội dung.')
          const slides = body.match(/[\s\S]{1,480}/gu) || []
          if (slides.length > 40) invalid('Quá 40 trang. Rút ngắn nội dung.')
          target = entry(
            'chuyen-de',
            (
              await create(
                'chuyen-de',
                {
                  title: title.slice(0, 150),
                  subject,
                  goal: (summary || title).slice(0, 350),
                  source: Number(b.doc),
                  slides: slides.map((s, i) => ({
                    heading: 'Phần ' + (i + 1),
                    body: s,
                    minutes: 5,
                  })),
                  _status: 'draft',
                },
                true,
              )
            ).id,
          )
        } else {
          const category = Number(b.category)
          if (kind === 'event' && !date) invalid('Chọn ngày sự kiện thực tế.')
          if (!body && !direct && kind !== 'link')
            invalid('Bổ sung nội dung hoặc chọn lưu liên kết.')
          const image = ext && formats[ext].startsWith('image/')
          const description =
            (date ? 'Ngày sự kiện: ' + date.split('-').reverse().join('/') + ' – ' : '') +
            (summary || body.slice(0, 190))
          const post = await create(
            'posts',
            {
              title,
              slug:
                (plainText(title).replaceAll(' ', '-').slice(0, 75) || 'tin') +
                '-' +
                key.slice(0, 10),
              generateSlug: false,
              heroImage: image ? mediaID : undefined,
              content: content(body || title, url, image ? undefined : mediaID),
              meta: { description },
              categories: category ? [category] : [],
              _status: 'draft',
            },
            true,
          )
          target = entry('posts', post.id)
        }
        await commitTransaction(req)
      } catch (e) {
        await killTransaction(req)
        throw e
      }
    }
    const record = { target, title, at: new Date().toISOString(), by: user.id, url, kind }
    fs.writeFileSync(dest, JSON.stringify(record), { mode: 0o600 })
    return reply(record)
  } catch (e: any) {
    const msg =
      e?.data?.errors?.map((x: any) => x.path + ' · ' + x.message).join(', ') ||
      (e instanceof SyntaxError
        ? 'Sai định dạng JSON.'
        : e?.code
          ? 'Không đọc được nguồn hoặc tệp. Kiểm tra Internet, DNS và chứng chỉ HTTPS.'
          : String(e.message || 'Không thể lưu.'))
    return reply({ error: msg.slice(0, 300) }, 400)
  } finally {
    if (lock) fs.rmdirSync(lock)
    if (locked) busy.delete(uid)
  }
}
