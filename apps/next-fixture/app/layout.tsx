import { StyleRegistry } from '@gild-ui/react/next'
import { headers } from 'next/headers'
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
// The direction of the page is the request's (`x-dir` of proxy.ts): `dir` on `<html>` is all a
// right-to-left page needs, since every class holds both directions.
export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const dir = (await headers()).get('x-dir') === 'rtl' ? 'rtl' : 'ltr'
  return (
    <html lang={dir === 'rtl' ? 'ar' : 'en'} dir={dir}>
      <body>
        <StyleRegistry>
          <Providers>{children}</Providers>
        </StyleRegistry>
      </body>
    </html>
  )
}
