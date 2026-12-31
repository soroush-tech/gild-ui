import type { ReactNode } from 'react'
import { CacheProvider, getStyleCache } from '@gild-ui/react/engine'

/** The page inside the style cache of Gild UI, so the styles it uses are found where it is drawn. */
export function PageShell({ children }: { readonly children: ReactNode }) {
  return <CacheProvider value={getStyleCache()}>{children}</CacheProvider>
}
