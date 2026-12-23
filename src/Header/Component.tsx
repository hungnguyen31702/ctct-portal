import '@/ctct/portal.css'
import '@/ctct/identity.css'
import '@/seven/site7.css'
import { HeaderClient } from './Component.client'
export function Header() {
  const day = new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Asia/Ho_Chi_Minh',
  })
  return <HeaderClient day={day} />
}
