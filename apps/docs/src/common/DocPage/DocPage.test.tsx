import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import type { PageContext as VikePageContext } from 'vike/types'
import { PageContext } from '#src/common/PageContext'
import { ThemeModeProvider } from '#src/theme/ThemeModeProvider'
import { hookImportLine } from '#src/common/nav'
import { DocPage } from './DocPage'

const FILE = 'packages/react/docs/customization.md'

const renderDocPage = (props: Parameters<typeof DocPage>[0]) => {
  const pageContext = { urlPathname: '/react/' } as VikePageContext
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ThemeModeProvider>
      <PageContext.Provider value={pageContext}>{children}</PageContext.Provider>
    </ThemeModeProvider>
  )
  return render(<DocPage {...props} />, { wrapper })
}

describe('DocPage', () => {
  it('renders the sidebar nav and the markdown body', () => {
    renderDocPage({ source: '# Doc Title\n\nBody copy.', file: FILE })
    // The sidebar renders in the aside and in the mobile drawer; both are hidden at jsdom's width.
    expect(
      screen.getAllByRole('navigation', { name: 'Gild UI documentation', hidden: true })
    ).toHaveLength(2)
    expect(screen.getByRole('heading', { name: 'Doc Title' })).toBeInTheDocument()
    expect(screen.getByText('Body copy.')).toBeInTheDocument()
  })

  it('shows the install and the import of its subject at the top, when it has them', () => {
    renderDocPage({ source: 'Body.', importLine: hookImportLine('useDebounce'), file: FILE })
    expect(screen.getByText((text) => text.includes('npm i @gild-ui/hooks'))).toBeInTheDocument()
  })

  it('renders its own title and strips the source chrome when title is given', () => {
    renderDocPage({ source: '# Source Chrome\n\nBody.', title: 'Page Title', file: FILE })
    expect(screen.getByRole('heading', { name: 'Page Title' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Source Chrome' })).not.toBeInTheDocument()
  })
})
