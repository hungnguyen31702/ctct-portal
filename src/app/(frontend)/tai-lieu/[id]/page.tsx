import {Label} from '@/edition32/Label'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { extension } from '@/ctct/docs'
import { FileText, Download, ArrowLeft } from 'lucide-react'
import './detail.css'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Chi tiết văn bản | Lữ đoàn 283' }
export default async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[1-9]\d{0,9}$/.test(id) || Number(id) > 2147483647) notFound()
  const db = await getPayload({ config })
  const {
    docs: [d],
  } = await db.find({
    collection: 'van-ban',
    limit: 1,
    overrideAccess: false,
    draft: false,
    depth: 1,
    where: { and: [{ id: { equals: Number(id) } }, { _status: { equals: 'published' } }] },
  })
  if (!d || !d.file || typeof d.file !== 'object' || !d.file.url || !extension(d.file)) notFound()
  const file = d.file,
    url = file.url!,
    pdf = extension(file) === 'PDF'
  return (
    <div className="ct-wrap detail283">
      <Link href="/tai-lieu">
        <ArrowLeft size={16} /> Kho tài liệu
      </Link>
      <header>
        <strong>
          <FileText size={18} /> {d.kind}
        </strong>
        <h1><Label text={d.title}/></h1>
      </header>
      <dl>
        {[
          ['Số hiệu', d.code || '—'],
          [
            'Ngày ban hành',
            new Date(d.issued).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }),
          ],
          ['Cơ quan ban hành', d.agency],
          ['Chủ đề', d.subject],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {d.summary && <p>{d.summary}</p>}
      <aside>
        <span>{file.filename}</span>
        {pdf && (
          <a href={url} target="_blank" rel="noopener noreferrer">
            Mở PDF ↗
          </a>
        )}
        <a download={file.filename || true} href={url}>
          <Download size={17} /> Tải {extension(file)}
        </a>
      </aside>
      {pdf && <iframe title={d.title} src={url} />}
    </div>
  )
}
