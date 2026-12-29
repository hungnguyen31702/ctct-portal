import { calendar, news } from '@/pages45/data'
import { Week45 } from '@/pages45/Week'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Điểm tin tuần | Sổ tay số 283' }
export default async function Week({ searchParams }: { searchParams: Promise<{ ngay?: string }> }) {
  const { date, range, today } = calendar((await searchParams).ngay)
  return (
    <Week45
      key={date(0)}
      list={await news(date(0), date(7))}
      start={date(0)}
      range={range}
      today={today}
      prev={date(-7)}
      next={date(7)}
    />
  )
}
