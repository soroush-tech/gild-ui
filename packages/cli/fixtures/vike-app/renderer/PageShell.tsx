import { StrictMode } from 'react'
import type { PageContext } from 'vike/types'

export function PageShell({ pageContext }: { pageContext: PageContext }) {
  const { Page } = pageContext
  return (
    <StrictMode>
      <Page />
    </StrictMode>
  )
}
