import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import type { PageContext as VikePageContext } from 'vike/types'
import { ThemeProvider } from '@gild-ui/react'
import { PageContext } from '#src/common/PageContext'
import { componentCategories } from '#src/common/nav'
import { dark } from '#src/theme/themes'
import { DocsNav } from './DocsNav'

const renderNav = (urlPathname: string) => {
  const pageContext = { urlPathname } as VikePageContext
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ThemeProvider theme={dark}>
      <PageContext.Provider value={pageContext}>{children}</PageContext.Provider>
    </ThemeProvider>
  )
  return render(<DocsNav />, { wrapper })
}

describe('DocsNav', () => {
  it('shows the sidebar of the rail item the page belongs to, not every group', () => {
    renderNav('/react/Button/')
    expect(screen.getByRole('link', { name: 'All components' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Installation' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Theme' })).not.toBeInTheDocument()
  })

  it('lists All components first, then every category as a folding group', () => {
    const { container } = renderNav('/react/components/')
    expect(screen.getByRole('link', { name: 'All components' })).toHaveAttribute(
      'href',
      '/react/components/'
    )
    for (const category of componentCategories) {
      expect(screen.getByText(category.label)).toBeInTheDocument()
    }
    expect(container.querySelectorAll('details')).toHaveLength(componentCategories.length)
  })

  it('opens the group that holds the current page, and no other', () => {
    const { container } = renderNav('/react/Button/')
    const open = Array.from(container.querySelectorAll('details[open]'))
    expect(open).toHaveLength(1)
    expect(open[0]).toContainElement(screen.getByRole('link', { name: 'Button' }))
  })

  it('shows the get started pages on the overview', () => {
    renderNav('/react/')
    expect(screen.getByRole('link', { name: 'Installation' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'page')
  })

  it('shows the style pages under Styles', () => {
    renderNav('/react/theme/')
    expect(screen.getByRole('link', { name: 'Theme' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'How to customize' })).toBeInTheDocument()
  })

  it('renders the markdown section nav on markdown paths', () => {
    renderNav('/react/markdown/Preview/')
    expect(screen.getByRole('navigation', { name: 'Markdown documentation' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Preview' })).toHaveAttribute('aria-current', 'page')
  })

  it('renders the command line section nav on command line paths', () => {
    renderNav('/cli/')
    expect(
      screen.getByRole('navigation', { name: 'Command line documentation' })
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'page')
  })

  it('renders the MCP server section nav on its paths', () => {
    renderNav('/mcp/releases/')
    expect(screen.getByRole('navigation', { name: 'MCP server documentation' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Releases' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('combobox', { name: 'Package' })).toHaveTextContent('MCP server')
  })

  it('renders the nav of Vue, React Native and their markdown on their paths', () => {
    renderNav('/vue/Button/')
    expect(screen.getByRole('navigation', { name: 'Vue documentation' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Button' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('combobox', { name: 'Package' })).toHaveTextContent('Gild UI for Vue')
  })

  it('lists the packages on the packages page, each with its version', () => {
    renderNav('/packages/')
    expect(screen.getByRole('link', { name: 'All packages' })).toHaveAttribute(
      'aria-current',
      'page'
    )
    for (const [name, href] of [
      ['Markdown', '/react/markdown/'],
      ['Gild UI for Vue', '/vue/'],
      ['Markdown for React Native', '/react-native/markdown/'],
      ['Command line', '/cli/'],
      ['MCP server', '/mcp/'],
    ]) {
      const link = screen.getByRole('link', { name: new RegExp(`^${name}\\s*v\\d`) })
      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveTextContent(/v\d+\.\d+\.\d+/)
      expect(link).not.toHaveAttribute('target')
    }
  })

  it('picks the package from a select that shows the current one', async () => {
    const user = userEvent.setup()
    renderNav('/react/components/')
    const select = screen.getByRole('combobox', { name: 'Package' })
    expect(select).toHaveTextContent('Gild UI for React')
    await user.click(select)
    const options = screen.getAllByRole('option')
    expect(options.map((option) => option.textContent)).toEqual([
      'Gild UI for React',
      'Markdown',
      'Gild UI for Vue',
      'Markdown for Vue',
      'Gild UI for React Native',
      'Markdown for React Native',
      'Gild UI for React Hybrid',
      'Command line',
      'MCP server',
    ])
    expect(options[0]).toHaveAttribute('aria-selected', 'true')
    expect(options[1]).toHaveAttribute('aria-selected', 'false')
  })

  it('opens the package that is chosen', async () => {
    const user = userEvent.setup()
    const assign = vi.fn()
    vi.stubGlobal('location', { ...window.location, assign })
    renderNav('/react/markdown/Preview/')
    await user.click(screen.getByRole('combobox', { name: 'Package' }))
    await user.click(screen.getByRole('option', { name: 'Command line' }))
    expect(assign).toHaveBeenCalledWith('/cli/')
    vi.unstubAllGlobals()
  })

  it('marks a component page of a family as current under its category', () => {
    renderNav('/react/Menu/')
    expect(screen.getByRole('link', { name: 'Menu' })).toHaveAttribute('aria-current', 'page')
  })

  it('normalizes a pathname without a trailing slash', () => {
    renderNav('/react/Button')
    expect(screen.getByRole('link', { name: 'Button' })).toHaveAttribute('aria-current', 'page')
  })

  it('falls back to the root path when urlPathname is empty', () => {
    renderNav('')
    expect(screen.getByRole('link', { name: 'Overview' })).toBeInTheDocument()
  })
})
