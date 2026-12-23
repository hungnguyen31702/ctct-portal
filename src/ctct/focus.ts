import type { Media } from '@/payload-types'
import type { CSSProperties } from 'react'

export function focus(media?: Media | string | number | null): CSSProperties {
  const coord = (v?: number | null) => Math.max(0, Math.min(100, v ?? 50))
  if (!media || typeof media !== 'object') return {}
  return { '--ct-focus': coord(media.focalX) + '% ' + coord(media.focalY) + '%' } as CSSProperties
}
