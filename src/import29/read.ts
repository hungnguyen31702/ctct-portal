import https from 'node:https'
import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'
import { parse } from './parser.js'
import { createHash } from 'node:crypto'
export const hash = (s: string | Buffer) => createHash('sha256').update(s).digest('hex')
export function clean(value: string) {
  const u = new URL(value.trim())
  if (
    u.protocol !== 'https:' ||
    u.port ||
    u.username ||
    u.password ||
    isIP(u.hostname) ||
    !u.hostname.includes('.') ||
    u.hostname.endsWith('.') ||
    u.hostname.startsWith('[') ||
    value.length > 2000
  )
    throw Error('Dùng URL HTTPS công khai, không kèm thông tin đăng nhập hoặc cổng riêng.')
  const hosts = process.env.CT283_IMPORT_HOSTS?.split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
  if (hosts?.length && !hosts.includes(u.hostname))
    throw Error('Tên miền chưa có trong CT283_IMPORT_HOSTS.')
  if (
    [...u.searchParams.keys()].some((k) =>
      /token|password|signature|credential|api.?key|session/i.test(k),
    )
  )
    throw Error('Loại bỏ tham số bí mật khỏi URL.')
  u.hash = ''
  return u
}
export function identity(value: string) {
  const u = clean(value)
  for (const k of [...u.searchParams.keys()])
    if (/^(utm_|gclid$|fbclid$)/i.test(k)) u.searchParams.delete(k)
  u.searchParams.sort()
  return u.href
}
export function publicIP(ip: string) {
  if (isIP(ip) !== 4) return false
  const [a, b, c] = ip.split('.').map(Number)
  return !(
    [0, 10, 127].includes(a) ||
    a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && (b === 168 || b === 0 || (b === 88 && c === 99))) ||
    (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) ||
    (a === 203 && b === 0 && c === 113)
  )
}
export async function readURL(value: string, file = false) {
  const signal = AbortSignal.timeout(file ? 45000 : 14000)
  let u = clean(value)
  for (let i = 0; i < 5; i++) {
    const ips = (await lookup(u.hostname, { family: 4, all: true })).map((a) => a.address)
    if (!ips.length || !ips.every(publicIP)) throw Error('Chặn địa chỉ nội bộ hoặc dành riêng.')
    const max = file ? 32 * 1024 * 1024 : 2 * 1024 * 1024
    const res = await new Promise<import('node:http').IncomingMessage>((ok, fail) => {
      const req = https.get(
        {
          hostname: ips[0],
          servername: u.hostname,
          port: 443,
          path: u.pathname + u.search,
          signal,
          agent: false,
          rejectUnauthorized: true,
          headers: {
            Host: u.hostname,
            Accept: file ? '*/*' : 'text/html,application/json,text/plain',
            'Accept-Encoding': 'identity',
            'User-Agent': 'SoTay283/1.0',
          },
        },
        ok,
      )
      req.once('error', fail)
    })
    if ([301, 302, 303, 307, 308].includes(res.statusCode!) && res.headers.location) {
      res.destroy()
      u = clean(new URL(res.headers.location, u).href)
      continue
    }
    if (res.statusCode !== 200) {
      res.destroy()
      throw Error('Nguồn trả HTTP ' + res.statusCode + '. Có thể lưu liên kết nếu đây là bài viết.')
    }
    const type = res.headers['content-type'] || ''
    if (
      Number(res.headers['content-length']) > max ||
      (!file && !/html|json|text\/plain/i.test(type))
    ) {
      res.destroy()
      throw Error(file ? 'Tệp vượt 32 MB.' : 'Dùng chế độ tệp trực tiếp hoặc kiểm tra lại URL.')
    }
    let n = 0
    const parts: Buffer[] = []
    for await (const part of res) {
      n += part.length
      if (n > max) throw Error('Quá giới hạn dung lượng.')
      parts.push(part)
    }
    return { url: u.href, type, data: Buffer.concat(parts) }
  }
  throw Error('Quá nhiều chuyển hướng.')
}
export function extract(raw: string, url: string, full: boolean) {
  const meta = new Map<string, string>(),
    titles: string[] = [],
    heads: string[] = [],
    paras: string[] = [],
    links = new Set<string>()
  const root = parse(raw)
  const text = (n: any, depth = 0): string =>
    depth > 80 ||
    ['style', 'script', 'template', 'noscript', 'iframe', 'svg', 'nav', 'footer'].includes(
      n.tagName,
    )
      ? ''
      : n.value || (n.childNodes || []).map((x: any) => text(x, depth + 1)).join('')
  const plain = (n: any) => text(n).replace(/\s+/g, ' ').trim()
  function walk(n: any, inside = false, depth = 0) {
    if (
      depth > 80 ||
      ['script', 'style', 'template', 'noscript', 'iframe', 'svg', 'nav', 'footer'].includes(
        n.tagName,
      )
    )
      return
    const a = Object.fromEntries((n.attrs || []).map((x: any) => [x.name, x.value]))
    if (n.tagName === 'meta' && a.content)
      meta.set((a.property || a.name || '').toLowerCase(), a.content)
    if (n.tagName === 'title') titles.push(plain(n))
    if (n.tagName === 'h1') heads.push(plain(n))
    const article =
      inside ||
      n.tagName === 'article' ||
      /article-body|article-content|detail-content|content-detail|detail__content|article__body|news-content|post-content|entry-content|articlebody/i.test(
        [a.class, a.id, a.itemprop].join(' '),
      )
    if (article && n.tagName === 'p' && paras.length < 160) paras.push(plain(n))
    if (
      links.size < 12 &&
      ((article && ['img', 'source', 'video', 'audio'].includes(n.tagName)) ||
        (n.tagName === 'a' && /\.(pdf|docx|mp3|m4a|mp4|webm)(\?|$)/i.test(a.href || '')))
    ) {
      try {
        links.add(clean(new URL(a['data-src'] || a.src || a.href, url).href).href)
      } catch {}
    }
    for (const c of n.childNodes || []) walk(c, article, depth + 1)
  }
  walk(root)
  const summary = meta.get('og:description') || meta.get('description') || paras[0] || ''
  const title = (meta.get('og:title') || heads[0] || titles[0] || '').trim().slice(0, 220)
  if (!title || /just a moment|captcha|access denied/i.test(title))
    throw Error('Không tìm được tiêu đề. Thử lưu liên kết.')
  const cover = meta.get('og:image')
  if (cover)
    try {
      links.add(clean(new URL(cover, url).href).href)
    } catch {}
  return {
    title,
    summary: summary.slice(0, 450),
    body: (full && paras.length ? paras.join('\n\n') : summary).slice(0, 30000),
    links: [...links].slice(-12),
    date: meta.get('article:published_time')?.slice(0, 10) || '',
  }
}
export const formats: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  mp4: 'video/mp4',
  webm: 'video/webm',
}
export function extension(buf: Buffer, url: string) {
  const s = buf.subarray(0, 16).toString('latin1')
  if (s.startsWith('%PDF-')) return 'pdf'
  if (
    s.startsWith('PK\x03\x04') &&
    buf.includes(Buffer.from('word/document.xml')) &&
    buf.includes(Buffer.from('[Content_Types].xml')) &&
    !buf.includes(Buffer.from('vbaProject.bin'))
  )
    return 'docx'
  if (s.startsWith('\xff\xd8\xff')) return 'jpg'
  if (s.startsWith('\x89PNG\r\n\x1a\n')) return 'png'
  if (s.startsWith('RIFF') && s.slice(8, 12) === 'WEBP') return 'webp'
  if (s.startsWith('ID3') || (buf[0] === 255 && (buf[1] & 224) === 224)) return 'mp3'
  if (s.slice(4, 8) === 'ftyp' && /^(M4A |mp4.|iso.|avc1|MSNV)/.test(s.slice(8)))
    return /\.m4a$/i.test(new URL(url).pathname) || s.slice(8, 11) === 'M4A' ? 'm4a' : 'mp4'
  if (s.startsWith('\x1a\x45\xdf\xa3') && buf.subarray(0, 256).includes(Buffer.from('webm')))
    return 'webm'
  throw Error('Không nhận dạng được tệp. Hãy lấy URL tải trực tiếp thay vì trang xem.')
}
