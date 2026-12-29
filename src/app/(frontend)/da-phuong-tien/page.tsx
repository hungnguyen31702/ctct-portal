import { Journey } from '@/new38/Journey'
import { records } from '@/gallery48/data'
import { redirect } from 'next/navigation'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Kho tư liệu — Lưới ảnh & Phim' }
export default async function Page({ searchParams }: { searchParams: Promise<{ loai?: string }> }) {
  if ((await searchParams).loai === 'radio') redirect('/truyen-thanh')
  return <Journey archive events={await records()} />
}
