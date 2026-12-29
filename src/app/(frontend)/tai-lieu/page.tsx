import { Shelf } from '@/studio47/Shelf'
import { read } from '@/modules61/extract'
import { searchFiles } from '@/modules61/extract'
import { documents, extension } from '@/ctct/docs'
import { portalLabel } from '@/ctct/portalLabel'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Kho tài liệu | Lữ đoàn 283' }
export default async function Library({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>
}) {
  const p = await searchParams
  const get = (k: string) => (typeof p[k] === 'string' ? p[k]!.trim() : '')
  const all = await documents()
  const q = portalLabel(get('q')),
    from = get('tu'),
    until = get('den')
  const eligible = all.filter(
    (d) =>
      (!get('loai') || d.type === get('loai')) &&
      (!get('de') || d.subject === get('de')) &&
      (!from || d.date >= from) &&
      (!until || (!!d.date && d.date <= until)),
  )
  const results = await searchFiles(eligible, q)
  const list = results.filter((d) => d.match)
  if (q) {
    const score = (d: (typeof list)[number]) =>
      portalLabel(d.code) === q
        ? 4
        : portalLabel(d.title) === q
          ? 3
          : portalLabel(d.title).includes(q)
            ? 2
            : portalLabel(d.subject).includes(q)
              ? 1
              : 0
    list.sort((a, b) => score(b) - score(a))
  }
  const pages = Math.max(1, Math.ceil(list.length / 6)),
    page = Math.min(pages, Math.max(1, parseInt(get('trang')) || 1))
  const rows = await Promise.all(
    list.slice((page - 1) * 6, page * 6).map(async (d) => ({
      title: d.title,
      type: d.type,
      summary: d.snippet || d.summary,
      code: d.code,
      agency: d.agency,
      date: d.date,
      href: d.href,
      files: await Promise.all(
        d.files.map(async (m) => ({
          url: m.url!,
          size: m.filesize || 0,
          updated: m.updatedAt,
          ext: extension(m),
          name: m.filename || '',
          text: extension(m) === 'DOCX' ? await read(m).catch(() => '') : '',
        })),
      ),
    })),
  )
  return (
    <Shelf
      key={JSON.stringify(p)}
      rows={rows}
      total={list.length}
      failed={results.some((d) => d.failed)}
      page={page}
      pages={pages}
      groups={[...new Set(all.map((d) => d.type))].map((type) => ({
        type,
        count: all.filter((d) => d.type === type).length,
      }))}
      subjects={[...new Set(all.map((d) => d.subject).filter(Boolean))]}
      values={{ q: get('q'), de: get('de'), loai: get('loai'), tu: from, den: until }}
    />
  )
}
