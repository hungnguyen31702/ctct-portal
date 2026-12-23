import { redirect } from 'next/navigation'
export default async function Page({ params }: { params: Promise<{ pageNumber: string }> }) {
  const { pageNumber } = await params
  redirect('/posts?muc=tat-ca&trang=' + encodeURIComponent(pageNumber))
}
