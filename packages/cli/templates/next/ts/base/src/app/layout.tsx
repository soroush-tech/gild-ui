// `next build` prerenders the pages without calling register() of src/instrumentation.ts, so the
// layout, which every page loads, configures the engine too: importing the setup module first runs
// it before any module below. The same call again does nothing.
import '../theme/setup'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { StyleRegistry } from '@gild-ui/next'
import { ThemeScript } from '@gild-ui/react/ThemeScript'
import { View } from '@gild-ui/react/View'
import { Header } from '../components/Header'
import { SchemeSwitch } from '../components/SchemeSwitch'
import { Providers } from '../theme/Providers'

export const metadata: Metadata = { title: '__TITLE_STRING__' }

/**
 * The frame every page renders in, a server component. The server renders the theme the app starts
 * in, with every theme in its CSS: ThemeScript puts the one the visitor chose on <html> before the
 * first paint, and the switch in the header chooses it. StyleRegistry writes the styles of each page
 * with its HTML.
 */
export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript names={['light', 'dark']} defaultTheme="__SCHEME__" />
      </head>
      <body>
        <StyleRegistry>
          <Providers>
            <Header>
              <SchemeSwitch />
            </Header>
            <View as="main" px={3} py={4}>
              {children}
            </View>
          </Providers>
        </StyleRegistry>
      </body>
    </html>
  )
}
