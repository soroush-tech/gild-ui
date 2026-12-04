import type { ReactNode } from 'react'
import { Providers } from './Providers'
import { setup } from './setup'

setup()

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
