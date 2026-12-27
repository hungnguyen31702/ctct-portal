import { Player } from '@/radio33/Player'
import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import React from 'react'

import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { HeaderThemeProvider as Providers } from '@/providers/HeaderTheme'
import '@/ctct/site.css'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

import './globals.css'
import { getServerSideURL } from '@/utilities/getURL'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      className={cn(GeistSans.variable, GeistMono.variable)}
      lang="vi"
      data-theme="light"
      suppressHydrationWarning
    >
      <head>
        <link href="/ctct.svg" rel="icon" type="image/svg+xml" />
      </head>
      <body>
        <Providers><Player>
          <Header />
          <main className="ct-main">{children}</main>
          <Footer />
        </Player></Providers>
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  openGraph: mergeOpenGraph(),
  twitter: {
    card: 'summary_large_image',
  },
}
