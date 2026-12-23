import { portalLabel } from '../portalLabel'
import { chapters } from './chapters'
import type { Episode } from './Station'

export const series = [
  ['chuyen-ke-o-dai-doi', 'Chuyện kể ở đại đội'],
  ['cau-chuyen-truyen-thanh', 'Câu chuyện truyền thanh'],
  ['qua-tang-am-nhac', 'Quà tặng âm nhạc dành cho chiến sĩ', 'Quà tặng âm nhạc'],
  ['bac-ho-voi-chien-si', 'Bác Hồ với chiến sĩ'],
  ['ky-su-truyen-thanh', 'Ký sự truyền thanh'],
  ['phong-su-phat-thanh', 'Phóng sự phát thanh'],
]
export const themes = [
  [
    'tin-don-vi',
    'Tin đơn vị',
    'Tin tức hoạt động',
    'Tin hoạt động',
    'Hoạt động đơn vị',
    'Tin Lữ đoàn',
  ],
  ['giao-duc-chinh-tri', 'Giáo dục chính trị'],
  [
    'phap-luat',
    'Pháp luật',
    'Góc pháp luật',
    'Tuyên truyền pháp luật',
    'Tuyên truyền phổ biến pháp luật',
    'Phổ biến giáo dục pháp luật',
  ],
  ['guong-dien-hinh', 'Gương điển hình', 'Gương người tốt việc tốt', 'Người tốt việc tốt'],
]
export const directory = [...series, ...themes]
export function matches(entry: string[], value: string) {
  const normalized =
    portalLabel(value)
      .replace(/^(?:\d+ )+/, '')
      .replace(/^chuyen muc /, '') + ' '
  return entry.slice(1).some((n) => normalized.startsWith(portalLabel(n) + ' '))
}
export function organize(all: Episode[]) {
  const map = new Map<string, Episode[]>()
  for (const [slug] of directory) map.set(slug, [])
  for (const e of all) {
    const parts = e.single ? chapters(e.script) : []
    for (const entry of directory) {
      const match = parts.find((p) => matches(entry, p.title))
      if (match || [e.title, ...e.topics].some((v) => matches(entry, v))) {
        map
          .get(entry[0])!
          .push(match ? { ...e, cue: match.seconds, stamp: match.stamp, segment: match.title } : e)
      }
    }
  }
  return map
}
