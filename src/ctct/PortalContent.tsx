import {Desk} from './Desk'
import { connection } from 'next/server'
import { getEpisodes } from './radio/episodes'
import { Station } from './radio/Station'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import type { ArchiveBlock, Page, Media } from '@/payload-types'
import { Lead } from './Lead'
import { PhotoGallery } from './PhotoGallery'
import { portalLabel, words } from './portalLabel'

type Block = Page['layout'][number]

// A manually selected Archive titled "Tin nổi bật" doubles as the homepage playlist.
function isFeatured(block: Block): block is ArchiveBlock {
  return (
    block.blockType === 'archive' &&
    block.populateBy === 'selection' &&
    !!block.selectedDocs?.length &&
    [block.blockName, words(block.introContent?.root)].some(
      (name) => portalLabel(name || '') === 'tin noi bat',
    )
  )
}

function photo(block?: Block) {
  if (
    block?.blockType === 'mediaBlock' &&
    block.media &&
    typeof block.media === 'object' &&
    block.media.url &&
    block.media.mimeType?.startsWith('image/')
  )
    return block.media
  return null
}

export async function PortalContent({
  hero,
  layout,
  home,
  album,
}: {
  hero: Page['hero']
  layout: Block[]
  home: boolean
  album: boolean
}) {
  const blocks = layout ?? []
  if (!home && !album)
    return (
      <>
        <RenderHero {...hero} />
        <RenderBlocks blocks={blocks} />
      </>
    )
  if (home) await connection()
  const pinned = home ? blocks.find(isFeatured) : undefined
  const groups: React.ReactNode[] = []
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i]
    const key = block.id || String(i)
    if (block === pinned) continue
    const first = photo(block)
    if (first) {
      const pictures: Media[] = [first]
      let next = photo(blocks[i + 1])
      while (next) {
        pictures.push(next)
        i++
        next = photo(blocks[i + 1])
      }
      groups.push(<PhotoGallery key={key} pictures={pictures} home={home} />)
    } else if (home && block.blockType === 'archive') {
      const pair = [block]
      const next = blocks[i + 1]
      if (next?.blockType === 'archive' && next !== pinned) {
        pair.push(next)
        i++
      }
      groups.push(
        <div key={key} className={pair.length === 2 ? 'ct-wrap ct-pair' : 'ct-single'}>
          {pair.map((section, n) => (
            <section key={section.id || n}>
              <RenderBlocks blocks={[section]} />
            </section>
          ))}
        </div>,
      )
    } else groups.push(<RenderBlocks key={key} blocks={[block]} />)
  }
  return (
    <>
      {home ? <Lead hero={hero} selected={pinned?.selectedDocs} /> : <RenderHero {...hero} />}
      {home && <Station compact episodes={await getEpisodes(true)} />}
      {home&&<Desk/>}
      {groups}
    </>
  )
}
