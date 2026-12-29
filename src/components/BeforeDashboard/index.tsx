import { Panel } from '@/modules61/Panel'
import Studio from '@/studio47/Studio'
import { overview } from '@/studio47/data'
export default async function Dashboard() {
  const data = await overview()
  return data ? (
    <Studio data={data}>
      <Panel mode="home" />
    </Studio>
  ) : (
    <Panel mode="home" />
  )
}
