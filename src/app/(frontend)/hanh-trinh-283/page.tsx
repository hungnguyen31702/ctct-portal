import { Journey } from '@/new38/Journey'
import { records } from '@/gallery48/data'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Hành trình 283' }
export default async function Page() {
  return <Journey events={await records()} />
}
