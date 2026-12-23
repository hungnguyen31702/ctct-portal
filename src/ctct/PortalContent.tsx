import { Home } from '@/seven/Home'
import { connection } from 'next/server'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import type { ArchiveBlock, Page, Media } from '@/payload-types'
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
  if (home) {
    await connection()
    return <Home selected={blocks.find(isFeatured)?.selectedDocs} />
  }
  if (!album)
    return (
      <>
        <RenderHero {...hero} />
        <RenderBlocks blocks={blocks} />
      </>
    )
  const groups: React.ReactNode[] = []
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i]
    const key = block.id || String(i)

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
    } else groups.push(<RenderBlocks key={key} blocks={[block]} />)
  }
  return (
    <>
      <RenderHero {...hero} />
      {groups}
    </>
  )
}
