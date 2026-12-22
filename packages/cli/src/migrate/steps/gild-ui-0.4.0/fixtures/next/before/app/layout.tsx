import { StyleRegistry } from '@gild-ui/react/next'
import { ThemeScript } from '@gild-ui/react/ThemeScript'
import type { ReactNode } from 'react'
import { Providers } from './Providers'
import { setup } from './setup'

// `next build` prerenders without calling `register()`, so the layout configures the engine too.
setup()

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript names={['light', 'dark']} defaultTheme="light" />
      </head>
      <body>
        <StyleRegistry>
          <Providers>{children}</Providers>
        </StyleRegistry>
      </body>
    </html>
  )
}
