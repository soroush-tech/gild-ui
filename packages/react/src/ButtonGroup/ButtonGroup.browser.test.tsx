import { resetForTests } from '@umber-style/react/testing'
import { screen } from '@testing-library/react'
import { afterAll, afterEach, describe, expect, it } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { Button } from '../Button'
import { configure, rtl } from '../engine'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { toRgb } from '../utils/test/toRgb'
import { ButtonGroup } from './ButtonGroup'

// A row's corners, overlap and seam are on the start and end sides of its buttons, measured where
// the browser draws them: on the right of a right-to-left page with the plugin and without it.

describe.each([
  ['ltr', false],
  ['rtl', false],
  ['ltr', true],
  ['rtl', true],
] as const)('a row of buttons in a %s page, with the plugin: %s', (dir, hasPlugin) => {
  afterEach(() => {
    document.documentElement.removeAttribute('dir')
  })
  afterAll(() => {
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  const start = dir === 'rtl' ? 'Right' : 'Left'
  const end = dir === 'rtl' ? 'Left' : 'Right'

  const show = () => {
    resetForTests()
    configure({ serverTheme: darkTheme, ...(hasPlugin && { plugins: [rtl()] }) })
    document.documentElement.dir = dir
    renderWithTheme(
      <ButtonGroup variant="contained" borderRadius="md" aria-label="group">
        <Button>One</Button>
        <Button>Two</Button>
        <Button>Three</Button>
      </ButtonGroup>
    )
    return screen.getAllByRole('button')
  }

  const corners = (button: HTMLElement, side: 'Left' | 'Right') => {
    const style = getComputedStyle(button)
    return [
      style.getPropertyValue(`border-top-${side.toLowerCase()}-radius`),
      style.getPropertyValue(`border-bottom-${side.toLowerCase()}-radius`),
    ]
  }

  it('rounds the start of the first button and the end of the last, and squares the rest', () => {
    const [first, middle, last] = show() as [HTMLElement, HTMLElement, HTMLElement]
    const r = darkTheme.radii.md
    expect(corners(first, start)).toEqual([r, r])
    expect(corners(first, end)).toEqual(['0px', '0px'])
    expect(corners(middle, start)).toEqual(['0px', '0px'])
    expect(corners(middle, end)).toEqual(['0px', '0px'])
    expect(corners(last, start)).toEqual(['0px', '0px'])
    expect(corners(last, end)).toEqual([r, r])
  })

  it('pulls each trailing button over the one before it, and draws the seam on its start edge', () => {
    const buttons = show()
    const thin = darkTheme.borderWidths.thin
    buttons.slice(1).forEach((button, at) => {
      const before = buttons[at]!.getBoundingClientRect()
      const box = button.getBoundingClientRect()
      const style = getComputedStyle(button)
      // The trailing button starts where the one before it ends, one border's width over it.
      if (dir === 'rtl') expect(box.right - before.left).toBeCloseTo(parseFloat(thin), 1)
      else expect(before.right - box.left).toBeCloseTo(parseFloat(thin), 1)
      expect(style.getPropertyValue(`margin-${start.toLowerCase()}`)).toBe(`-${thin}`)
      expect(style.getPropertyValue(`margin-${end.toLowerCase()}`)).toBe('0px')
      expect(style.getPropertyValue(`border-${start.toLowerCase()}-color`)).toBe(
        toRgb(darkTheme.palette.primary.dark)
      )
      expect(style.getPropertyValue(`border-${end.toLowerCase()}-color`)).not.toBe(
        toRgb(darkTheme.palette.primary.dark)
      )
    })
  })
})
