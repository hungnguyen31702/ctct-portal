import { getPayload } from 'payload'
import config from '@payload-config'
import { live } from '@/seven/data'
import Class72 from '@/seven/Class72'
import { notFound } from 'next/navigation'
export const dynamic = 'force-dynamic'
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[1-9]\d{0,9}$/.test(id) || Number(id) > 2147483647) notFound()
  const [d] = await live(await getPayload({ config }), Number(id))
  if (!d) notFound()
  return (
    <Class72
      title={d.title}
      slides={d.slides}
      back={'/hoc-tap/' + id}
      source={'/tai-lieu/' + d.links.source?.id}
    />
  )
}
