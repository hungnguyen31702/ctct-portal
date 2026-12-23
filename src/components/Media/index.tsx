import { isAudio } from '@/ctct/radio/mp3'
import React, { Fragment } from 'react'

import type { Props } from './types'

import { ImageMedia } from './ImageMedia'
import { VideoMedia } from './VideoMedia'

export const Media: React.FC<Props> = (props) => {
  const { className, htmlElement = 'div', resource } = props

  if(resource&&typeof resource==='object'&&resource.url&&(/\.(pdf|docx)$/i.test(resource.filename||'')||['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(resource.mimeType||''))){
   if(props.fill)return null
   const pdf=resource.mimeType==='application/pdf'||/\.pdf$/i.test(resource.filename||'')
   return <div className="docbox283"><div className="libfile"><span>{resource.filename}</span><a href={resource.url} download={resource.filename||true}>Tải {pdf?'PDF':'DOCX'} ↓</a></div>
   {pdf&&<details><summary>Xem PDF tại đây</summary><iframe title={resource.filename||'Tài liệu PDF'} loading="lazy" src={resource.url}/></details>}</div>
  }
  if (isAudio(resource)) {
    if (props.fill) return null
    return (
      <audio controls preload="none" src={resource.url} aria-label={props.alt || 'Nghe bản ghi'} />
    )
  }
  const isVideo = typeof resource === 'object' && resource?.mimeType?.includes('video')
  const Tag = htmlElement || Fragment

  return (
    <Tag
      {...(htmlElement !== null
        ? {
            className,
          }
        : {})}
    >
      {isVideo ? <VideoMedia {...props} /> : <ImageMedia {...props} />}
    </Tag>
  )
}
