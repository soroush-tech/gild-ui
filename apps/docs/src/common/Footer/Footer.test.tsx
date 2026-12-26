import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { ThemeProvider } from '@gild-ui/react'
import { PACKAGES } from '#src/common/packages'
import { sectionPath } from '#src/common/sectionPath'
import { dark } from '#src/theme/themes'
import { Footer } from './Footer'

const renderFooter = () =>
  render(
    <ThemeProvider theme={dark}>
      <Footer />
    </ThemeProvider>
  )

describe('Footer', () => {
  it('shows the name and what the work is', () => {
    renderFooter()
    const footer = screen.getByRole('contentinfo')
    expect(footer).toHaveTextContent('SOROUSH.TECH')
    expect(footer).toHaveTextContent(
      'Gild UI: themeable components for React, Vue and React Native, with Markdown and a command line to set them up.'
    )
    expect(footer).not.toHaveTextContent('proprietary')
    expect(footer.querySelector('img')).toHaveAttribute('alt', '')
  })

  it('links the docs of every package of Gild UI', () => {
    renderFooter()
    const docs = within(screen.getByRole('navigation', { name: 'Documentation' }))
    expect(docs.getAllByRole('link').map((link) => link.textContent)).toEqual([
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
    for (const entry of PACKAGES) {
      const link = docs.getByRole('link', { name: entry.name })
      expect(link).toHaveAttribute('href', sectionPath(entry.docs, '/'))
      expect(link).not.toHaveAttribute('target')
    }
  })

  it('links the places the work lives, each in a tab of its own', () => {
    renderFooter()
    const places = within(screen.getByRole('navigation', { name: 'Connectivity' }))
    expect(places.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'GitHub',
      'npm',
      'soroush.tech',
    ])
    expect(places.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/soroush-tech/gild-ui'
    )
    expect(places.getByRole('link', { name: 'npm' })).toHaveAttribute(
      'href',
      'https://www.npmjs.com/org/gild-ui'
    )
    expect(places.getByRole('link', { name: 'soroush.tech' })).toHaveAttribute(
      'href',
      'https://soroush.tech'
    )
    for (const link of places.getAllByRole('link')) expect(link).toHaveAttribute('target', '_blank')
  })

  it('says who owns it', () => {
    renderFooter()
    expect(screen.getByText(/2026 SOROUSH.TECH. ALL RIGHTS RESERVED./)).toBeInTheDocument()
  })
})
