import { StyleRegistry } from '@gild-ui/react/next'
import type { ReactNode } from 'react'
import './nonce'
import { Providers } from './Providers'
import { setup } from './setup'

// `next build` prerenders without calling `register()` of instrumentation.ts, so the layout, which
// every page of the build loads, configures the engine too. The same call again does nothing.
setup()

export const metadata = { title: 'Server components', icons: { icon: 'data:,' } }

// A server component: the server never knows the browser's theme, so it renders the app's default
// theme (the `serverTheme` of `setup`), and `Providers` shows the stored theme after
// hydration. `StyleRegistry` writes the styles of each request with the nonce proxy.ts gave it.
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <StyleRegistry>
          <Providers>{children}</Providers>
        </StyleRegistry>
      </body>
    </html>
  )
}
