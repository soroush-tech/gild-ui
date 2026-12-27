import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithTheme } from '#src/test/utils/wrapper'
import { Readme } from './Readme'

const VIEW = 'packages/react/src/View/README.md'

describe('Readme', () => {
  it('renders markdown with links rewritten to site routes', () => {
    renderWithTheme(<Readme source="See [Button](../Button/README.md) for actions." file={VIEW} />)
    expect(screen.getByRole('link', { name: 'Button' })).toHaveAttribute('href', '/react/Button/')
  })

  it("resolves a README's links from the file it is", () => {
    renderWithTheme(
      <Readme source="As for [View](../View/README.md)." file="packages/vue/src/Button/README.md" />
    )
    expect(screen.getByRole('link', { name: 'View' })).toHaveAttribute('href', '/vue/View/')
  })

  it('strips the leading H1 when stripChrome is set', () => {
    renderWithTheme(<Readme source={'# Chrome Title\n\nBody text.'} file={VIEW} stripChrome />)
    expect(screen.queryByRole('heading', { name: 'Chrome Title' })).not.toBeInTheDocument()
    expect(screen.getByText('Body text.')).toBeInTheDocument()
  })

  it('keeps the H1 by default', () => {
    renderWithTheme(<Readme source={'# Kept Title\n\nBody.'} file={VIEW} />)
    expect(screen.getByRole('heading', { name: 'Kept Title' })).toBeInTheDocument()
  })

  it('drops the title a README starts with, after its badges, when stripTitle is set', () => {
    const source = [
      '[![npm](https://example.com/badge.svg)](https://example.com)',
      '',
      '## Gild UI for **Vue**',
      '',
      'The components.',
      '',
      '## Install',
    ].join('\n')
    renderWithTheme(<Readme source={source} file={VIEW} stripChrome stripTitle />)
    expect(screen.queryByRole('heading', { name: 'Gild UI for Vue' })).toBeNull()
    expect(screen.getByText('The components.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Install' })).toBeInTheDocument()
  })
})
