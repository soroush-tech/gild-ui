import { StrictMode } from 'react'
import { CacheProvider, getStyleCache } from '@gild-ui/react/engine'
import type { PageContext } from 'vike/types'
import { Routes } from '#src/common/Routes'
import { Providers } from '#src/common/Providers'
export function Bootstrap({ pageContext }: Readonly<{ pageContext: PageContext }>) {
  return (
    <StrictMode>
      <CacheProvider value={getStyleCache()}>
        <Providers>
          <Routes pageContext={pageContext} />
        </Providers>
      </CacheProvider>
    </StrictMode>
  )
}
