import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { Quote } from './Quote'
import { lastColor, overrides } from '../utils/test/overrides'
import { getStyleRules } from '../utils/test/getStyleRules'
import { rootCases } from '../utils/test/rootCases'

describe('Quote', () => {
  // Which side the border lands on is the browser's to work out: see Quote.browser.test.tsx.
  it('renders children inside a 2px solid border on the side the text starts', () => {
    renderWithTheme(<Quote>quoted text</Quote>)
    const el = screen.getByText('quoted text')
    expect(el).toBeInTheDocument()
    const rule = getStyleRules()
      .map((r) => r.cssText)
      .find((text) => text.includes('border-inline-start'))
    expect(rule).toMatch(/border-inline-start: 2px solid/)
  })
})

describe('Quote style', () => {
  it('takes a list of entries, the later one winning, and drops false, null and undefined', () => {
    renderWithTheme(
      <Quote data-testid="root" style={[overrides.first, false, null, undefined, overrides.second]}>
        text
      </Quote>
    )
    expect(lastColor(screen.getByTestId('root'))).toBe('rgb(4, 5, 6)')
  })
})

describe('Quote overrides', () => {
  it.each(
    rootCases(
      (props) => <Quote data-testid="root" {...props} />,
      () => screen.getByTestId('root')
    )
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})
