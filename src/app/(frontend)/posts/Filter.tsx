'use client'
import { useRouter } from 'next/navigation'
import { ChevronDown, ListFilter } from 'lucide-react'
export function Filter({ tabs, value }: { tabs: string[][]; value: string }) {
  const router = useRouter()
  return (
    <label className="choose283">
      <ListFilter size={17} />
      Chọn chuyên mục
      <ChevronDown size={15} />
      <select
        aria-label="Chọn chuyên mục"
        value={value}
        onChange={(e) => router.push('/posts?muc=' + e.target.value)}
      >
        {tabs.map(([k, label]) => (
          <option value={k} key={k}>
            {label}
          </option>
        ))}
      </select>
    </label>
  )
}
