import { StrictMode } from 'react'
import { CacheProvider, getStyleCache } from '@gild-ui/react/engine'
import type { PageContext } from 'vike/types'
import { PageContextProvider } from './usePageContext'

/**
 * The page inside its +Layout. The style cache is Gild UI's, so the styles the page
 * uses are found where it is drawn, and every component of the page can read its pageContext.
 */
export function PageShell({ pageContext }: { readonly pageContext: PageContext }) {
  const { Page, config } = pageContext
  const { Layout } = config
  return (
    <StrictMode>
      <CacheProvider value={getStyleCache()}>
        <PageContextProvider pageContext={pageContext}>
          {Layout ? (
            <Layout>
              <Page />
            </Layout>
          ) : (
            <Page />
          )}
        </PageContextProvider>
      </CacheProvider>
    </StrictMode>
  )
}
