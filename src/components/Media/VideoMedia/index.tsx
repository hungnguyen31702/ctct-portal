'use client'
import type { Props } from '../types'
export function VideoMedia({ resource, videoClassName, onClick, fill }: Props) {
  if (!resource || typeof resource !== 'object' || !resource.url) return null
  return (
    <video
      controls={!fill}
      muted={!!fill}
      playsInline
      preload="metadata"
      className={videoClassName}
      onClick={onClick}
      src={resource.url}
      aria-label={resource.alt || 'Video'}
      style={{ width: '100%', maxHeight: '75vh', background: '#081c30' }}
    />
  )
}
