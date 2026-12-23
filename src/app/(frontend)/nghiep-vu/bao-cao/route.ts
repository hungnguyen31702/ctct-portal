import { staff, stats, headings } from '@/modules61/desk'
import { canReview } from '@/modules61/schema'
export async function GET() {
  const { user } = await staff()
  if (!canReview(user?.id)) return new Response('Không có quyền', { status: 403 })
  const { metrics, rows } = await stats()
  const csv = [['Chỉ tiêu', 'Số lượng'], ...metrics, [], headings, ...rows]
    .map((row) =>
      row
        .map(
          (x) =>
            '"' +
            String(x)
              .replace(/^([\s\uFEFF]*[=+@-]|[\t\r\n])/, "'$1")
              .replaceAll('"', '""') +
            '"',
        )
        .join(','),
    )
    .join('\r\n')
  return new Response('\uFEFF' + csv, {
    headers: {
      'Content-Type': 'text/csv;charset=utf-8',
      'Content-Disposition': 'attachment; filename="bao-cao-283.csv"',
      'Cache-Control': 'private,no-store',
    },
  })
}
