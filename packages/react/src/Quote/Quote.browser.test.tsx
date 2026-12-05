import { resetForTests } from '@umber-style/react/testing'
import { screen } from '@testing-library/react'
import { afterAll, afterEach, describe, expect, it } from 'vitest'
import { baseTheme } from '@gild-ui/core/theme'
import { configure, rtl } from '../engine'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { Quote } from './Quote'

// The border is on the side the text starts, measured where the browser draws it: the left in a
// left-to-right page, the right in a right-to-left one, with the plugin and without it.
describe.each([
  ['ltr', false],
  ['rtl', false],
  ['ltr', true],
  ['rtl', true],
] as const)('Quote in a %s page, with the plugin: %s', (dir, hasPlugin) => {
  afterEach(() => {
    document.documentElement.removeAttribute('dir')
  })
  afterAll(() => {
    resetForTests()
    configure({ serverTheme: baseTheme })
  })

  it('draws its border on the side the text starts', () => {
    resetForTests()
    configure({ serverTheme: baseTheme, ...(hasPlugin && { plugins: [rtl()] }) })
    document.documentElement.dir = dir
    renderWithTheme(<Quote>quoted text</Quote>)
    const style = getComputedStyle(screen.getByText('quoted text'))
    const [start, end] = dir === 'rtl' ? ['Right', 'Left'] : ['Left', 'Right']
    expect(style.getPropertyValue(`border-${start.toLowerCase()}-width`)).toBe('2px')
    expect(style.getPropertyValue(`border-${start.toLowerCase()}-style`)).toBe('solid')
    expect(style.getPropertyValue(`border-${end.toLowerCase()}-style`)).toBe('none')
  })
})
