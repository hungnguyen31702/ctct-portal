export const topics = [
  'Chế độ, chính sách',
  'Đời sống, sinh hoạt',
  'Pháp luật, kỷ luật',
  'Học tập, huấn luyện',
]
export const states = ['Mới nhận', 'Đang xử lý', 'Đã tiếp thu', 'Đã giải đáp']
export const endpoint = '/hom-thu-gop-y/xu-ly'
export type Answer = {
  category: string
  heading: string
  reply: string
  office: string
  status: number
  changed: string
}
export type Ticket = Answer & {
  id: string
  title: string
  body: string
  sender: string
  contact: string
  private_reply: string
  visible: boolean
  ext: string
  revision: number
  created: string
}
export async function send(data: FormData) {
  const r = await fetch(endpoint, {
    method: 'POST',
    headers: { 'X-Hop-Thu': '1' },
    body: data,
    cache: 'no-store',
  })
  const obj = await r.json().catch(() => null)
  if (!r.ok || !obj) throw new Error(obj?.error || 'Không kết nối được hòm thư. Vui lòng thử lại.')
  return obj
}
export const date = (s: string) =>
  new Date(s).toLocaleDateString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
