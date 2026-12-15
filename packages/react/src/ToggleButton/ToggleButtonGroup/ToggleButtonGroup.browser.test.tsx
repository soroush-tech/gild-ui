import { resetForTests } from '@umber-style/react/testing'
import { screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterAll, afterEach, describe, expect, it } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { Direction } from '../../entries/Direction'
import { configure, rtl } from '../../engine'
import { renderWithTheme } from '../../utils/test/renderWithTheme'
import { toRgb } from '../../utils/test/toRgb'
import { ToggleButton } from '../ToggleButton'
import { ToggleButtonGroup } from './ToggleButtonGroup'

// The group draws a selected button's start edge in its own color, where it draws the seam, measured
// where the browser draws it: on the right of a right-to-left page or `Direction`, with the plugin
// and without it. The button is of another color, so the edge the group draws shows apart from the
// rest of the button's outline.

describe.each([
  ['ltr', 'page', false],
  ['rtl', 'page', false],
  ['rtl', 'Direction', false],
  ['ltr', 'page', true],
  ['rtl', 'page', true],
  ['rtl', 'Direction', true],
] as const)('a selected button in a %s %s, with the plugin: %s', (dir, from, hasPlugin) => {
  afterEach(() => {
    document.documentElement.removeAttribute('dir')
  })
  afterAll(() => {
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  const start = dir === 'rtl' ? 'right' : 'left'
  const end = dir === 'rtl' ? 'left' : 'right'
  const group = toRgb(darkTheme.palette.primary.main)
  const own = toRgb(darkTheme.palette.success.main)

  const show = () => {
    resetForTests()
    configure({ serverTheme: darkTheme, ...(hasPlugin && { plugins: [rtl()] }) })
    const row = (
      <ToggleButtonGroup color="primary" value="two" isExclusive aria-label="group">
        <ToggleButton value="one">One</ToggleButton>
        <ToggleButton value="two" color="success">
          Two
        </ToggleButton>
        <ToggleButton value="three">Three</ToggleButton>
      </ToggleButtonGroup>
    )
    let ui: ReactNode = row
    if (from === 'page') document.documentElement.dir = dir
    else ui = <Direction dir={dir}>{row}</Direction>
    renderWithTheme(ui)
    return screen.getByRole('button', { name: 'Two' })
  }

  it('draws its start edge in the color of the group, and its end edge in its own', () => {
    const style = getComputedStyle(show())
    expect(style.getPropertyValue(`border-${start}-color`)).toBe(group)
    expect(style.getPropertyValue(`border-${end}-color`)).toBe(own)
  })
})
