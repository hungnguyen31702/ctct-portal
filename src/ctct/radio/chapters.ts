import { portalLabel } from '../portalLabel'
const names = [
  'Tin hoạt động đơn vị',
  'Gương người tốt, việc tốt',
  'Góc pháp luật',
  'Quà tặng âm nhạc',
  'Lời hay – Ý đẹp',
  'Chuyện kể ở đại đội',
  'Câu chuyện truyền thanh',
  'Bác Hồ với chiến sĩ',
  'Ký sự truyền thanh',
  'Phóng sự phát thanh',
]
export function labels(text: string) {
  const lines = text.split('\n').map((l) =>
    portalLabel(l)
      .replace(/^(?:\d+ )+/, '')
      .replace(/^chuyen muc /, ''),
  )
  return names.filter((name) => lines.some((l) => (l + ' ').startsWith(portalLabel(name) + ' ')))
}
export function chapters(text: string) {
  const result: { seconds: number; stamp: string; title: string; body: string }[] = []
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    const m = line.match(/^\[?((?:(\d{1,2}):)?(\d{1,3}):([0-5]\d))\]?\s+(?:[-–—]\s*)?(.+)$/)
    const seconds = m ? Number(m[2] || 0) * 3600 + Number(m[3]) * 60 + Number(m[4]) : -1
    const last = result[result.length - 1]
    if (m && (!m[2] || Number(m[3]) < 60) && (!last || seconds > last.seconds))
      result.push({ seconds, stamp: m[1], title: m[5], body: '' })
    else if (last && line) last.body += line + '\n'
  }
  return result
}
