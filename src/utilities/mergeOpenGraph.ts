import type { Metadata } from 'next'
import { getServerSideURL } from './getURL'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description: 'Thông tin, giáo dục và tuyên truyền.',
  images: [
    {
      url: `${getServerSideURL()}/ctct.svg`,
    },
  ],
  siteName: 'Cổng thông tin Công tác chính trị',
  title: 'Cổng thông tin Công tác chính trị',
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
