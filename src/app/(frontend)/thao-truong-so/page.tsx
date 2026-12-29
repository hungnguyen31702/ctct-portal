import { Frame } from '@/journey28/Frame'
import Practice from '@/studio47/Practice'
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; classic?: string }>
}) {
  const { id, classic } = await searchParams
  return classic ? (
    <Frame tab="sim" id={typeof id === 'string' ? id : ''} />
  ) : (
    <Practice id={typeof id === 'string' ? id : ''} />
  )
}
