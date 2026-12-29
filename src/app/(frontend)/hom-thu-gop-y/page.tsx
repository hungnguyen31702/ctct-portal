import { mailbox } from '@/mail36/server'
import { Mailbox } from '@/mail36/Mailbox'
export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Hòm thư hỏi – đáp & Phản ánh nội bộ | Lữ đoàn 283',
  robots: { index: false, follow: false },
}
export default async function Page() {
  const pool = await mailbox()
  const data = await pool.query(
    'SELECT category,heading,office,reply,status,changed::text FROM mail283.letters WHERE visible=true AND status IN (2,3) ORDER BY changed DESC',
  )
  return <Mailbox answers={data.rows} />
}
