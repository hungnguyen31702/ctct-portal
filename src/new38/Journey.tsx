'use client'
import { History45 } from '@/pages45/History'
import { Curtain } from '@/open40/Curtain'
import { useCallback, useState, useEffect } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Atlas, TabIcon } from '@/map43/Atlas'
const routes = ['', '?tab=dong-thoi-gian', '?tab=ban-do', '?tab=tieu-doan-3', '?tab=kho']
const labels = [
  'Truyền thống vẻ vang',
  'Dòng thời gian',
  'Bản đồ QK4 & 283',
  'Tiểu đoàn 3',
  'Kho tư liệu',
]
const url = '/hanh-trinh-283'
import { Gallery, Tradition } from '@/gallery48/Gallery'
import type { Moment } from '@/gallery48/data'
import '@/gallery48/style.css'
const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('đ', 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
export function Journey({ events, archive = false }: { events: Moment[]; archive?: boolean }) {
  const params = useSearchParams()
  const deep = archive || !!params?.toString()
  const active = archive ? 4 : Math.max(0, routes.indexOf('?tab=' + params?.get('tab')))
  useEffect(() => {
    const tab = document.querySelector<HTMLElement>('.rail48 a[aria-current]')
    if (tab && innerWidth < 800)
      tab
        .closest('.rail48')
        ?.scrollTo({
          left: tab.offsetLeft - (innerWidth - tab.offsetWidth) / 2,
          behavior: 'smooth',
        })
  }, [active])
  const [intro, show] = useState(false)
  const heritage = events.filter((x) =>
    /nguyen viet xuan|tieu doan 3/.test(fold(x.title + ' ' + x.info)),
  )
  const closeCurtain = useCallback(() => show(false), [])
  useEffect(() => {
    if (
      deep ||
      location.hash ||
      location.search ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    try {
      const from = Number(sessionStorage.getItem('fromHome48'))
      sessionStorage.removeItem('fromHome48')
      if (!from || Date.now() - from > 30000) return
      if (sessionStorage.getItem('283:chapter40')) return
      sessionStorage.setItem('283:chapter40', '1')
      show(true)
    } catch {
      return
    }
  }, [deep])
  useEffect(() => {
    if (active || deep) closeCurtain()
  }, [active, deep, closeCurtain])
  return (
    <div className="tour48">
      {intro && <Curtain close={closeCurtain} />}
      <div className="rail48">
        <nav className="tabs38" aria-label="Hành trình 283">
          <i data-layout-id="tab283" style={{ transform: 'translateX(' + active * 100 + '%)' }} />
          {labels.map((l, j) => (
            <Link
              key={j}
              href={url + routes[j]}
              aria-current={active === j ? 'page' : undefined}
              onClick={(e) => {
                if (archive || e.metaKey || e.ctrlKey || e.shiftKey) return
                e.preventDefault()
                show(false)
                window.history.pushState(null, '', url + routes[j])
              }}
            >
              <TabIcon i={j} />
              {l}
            </Link>
          ))}
        </nav>
      </div>
      {active === 0 ? (
        <Tradition events={events} />
      ) : active === 4 ? (
        <Gallery events={events} archive={archive} />
      ) : (
        <div className="journey38 view43">
          {active === 2 ? (
            <Atlas events={events} />
          ) : (
            <History45 key={active} unit={active === 3} events={events} heritage={heritage} />
          )}
        </div>
      )}
    </div>
  )
}
