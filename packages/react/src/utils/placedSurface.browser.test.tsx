import { resetForTests } from '@umber-style/react/testing'
import { screen } from '@testing-library/react'
import { userEvent } from 'vitest/browser'
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { Autocomplete } from '../Autocomplete'
import { configure, rtl } from '../engine'
import { Menu } from '../Menu'
import { MenuItem } from '../MenuItem'
import { Tooltip, type TooltipPlacement } from '../Tooltip'
import { View } from '@gild-ui/react-core/View'
import { renderWithTheme } from './test/renderWithTheme'

// A surface placed from a measurement is placed by its inline `top` and `left`, in the page's
// pixels, in both directions. `:dir()` is a real browser's, so it is checked here, not in jsdom.

const surfaceOf = (element: HTMLElement) => {
  let node: HTMLElement | null = element
  while (node && getComputedStyle(node).position !== 'fixed') node = node.parentElement
  return node as HTMLElement
}

// The `right` that the rules of the page give the element: a fixed box's computed `right` is a
// used length even when none is set, so the rules themselves are read.
const declaredRight = (element: HTMLElement, rules: CSSRuleList): string[] =>
  Array.from(rules).flatMap((rule) => {
    if (rule instanceof CSSStyleRule) {
      return element.matches(rule.selectorText) && rule.style.right ? [rule.style.right] : []
    }
    return 'cssRules' in rule ? declaredRight(element, rule.cssRules as CSSRuleList) : []
  })

const expectPlaced = async (find: () => HTMLElement) => {
  await vi.waitFor(() => expect(surfaceOf(find())).toBeVisible())
  const surface = surfaceOf(find())
  const { left, width } = surface.getBoundingClientRect()
  expect(
    Array.from(document.styleSheets).flatMap((sheet) => declaredRight(surface, sheet.cssRules))
  ).toEqual([])
  expect(left).toBeCloseTo(parseFloat(surface.style.left), 0)
  expect(width).toBeLessThan(window.innerWidth / 2)
  expect(width).toBeCloseTo(surface.scrollWidth, -1)
}

const surfaces: Record<string, () => React.ReactElement> = {
  tooltip: () => (
    <Tooltip title="Short" isOpen>
      <button type="button">Anchor</button>
    </Tooltip>
  ),
  menu: () => (
    <Menu isOpen trigger={<button type="button">Anchor</button>}>
      <MenuItem>One</MenuItem>
    </Menu>
  ),
  autocomplete: () => <Autocomplete options={['Berlin']} aria-label="City" />,
}
const finders: Record<string, () => HTMLElement> = {
  tooltip: () => screen.getByRole('tooltip'),
  menu: () => screen.getByRole('menu'),
  autocomplete: () => screen.getByRole('listbox'),
}

describe.each([
  ['ltr', false],
  ['rtl', false],
  ['ltr', true],
  ['rtl', true],
] as const)('a placed surface in a %s page, with the plugin: %s', (dir, hasPlugin) => {
  afterEach(() => {
    document.documentElement.removeAttribute('dir')
  })
  afterAll(() => {
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  it.each(Object.keys(surfaces))('keeps %s where its placement puts it', async (name) => {
    resetForTests()
    configure({ serverTheme: darkTheme, ...(hasPlugin && { plugins: [rtl()] }) })
    document.documentElement.dir = dir
    renderWithTheme(surfaces[name]!())
    if (name === 'autocomplete') {
      await userEvent.click(screen.getByRole('combobox'))
      await userEvent.keyboard('{ArrowDown}')
    }
    await expectPlaced(finders[name]!)
  })
})

// The list of an Autocomplete is made as wide as the field before it is placed: in a right-to-left
// page it ends at the field's right edge, so the width it is placed with decides where it starts.
// It is opened from the keys with nothing typed, so its first placement is the one measured.
describe.each([
  ['ltr', false],
  ['rtl', false],
  ['ltr', true],
  ['rtl', true],
] as const)('the list of an Autocomplete in a %s page, with the plugin: %s', (dir, hasPlugin) => {
  afterEach(() => {
    document.documentElement.removeAttribute('dir')
  })
  afterAll(() => {
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  it('lines up with the field on its first placement', async () => {
    resetForTests()
    configure({ serverTheme: darkTheme, ...(hasPlugin && { plugins: [rtl()] }) })
    document.documentElement.dir = dir
    renderWithTheme(
      <View position="absolute" top="100px" left="150px">
        <Autocomplete options={['Berlin']} aria-label="City" />
      </View>
    )
    screen.getByRole('combobox').focus()
    await userEvent.keyboard('{ArrowDown}')
    await vi.waitFor(() => expect(surfaceOf(screen.getByRole('listbox'))).toBeVisible())
    const field = (
      screen.getByRole('combobox').parentElement as HTMLElement
    ).getBoundingClientRect()
    const list = surfaceOf(screen.getByRole('listbox')).getBoundingClientRect()
    const start = dir === 'rtl' ? 'right' : 'left'
    expect(Math.abs(list[start] - field[start])).toBeLessThanOrEqual(1)
    expect(list.width).toBeGreaterThanOrEqual(field.width)
  })
})

// The arrow is measured from the tooltip's left edge in the page's pixels: it stays on the edge that
// faces the anchor, and under the anchor's middle, in both directions.
describe.each([
  ['ltr', false],
  ['rtl', false],
  ['ltr', true],
  ['rtl', true],
] as const)('the arrow of a tooltip in a %s page, with the plugin: %s', (dir, hasPlugin) => {
  afterEach(() => {
    document.documentElement.removeAttribute('dir')
  })
  afterAll(() => {
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  it.each<TooltipPlacement>(['top', 'top-start', 'bottom-end', 'left', 'right'])(
    'points at the anchor from a %s placement',
    async (placement) => {
      resetForTests()
      configure({ serverTheme: darkTheme, ...(hasPlugin && { plugins: [rtl()] }) })
      document.documentElement.dir = dir
      renderWithTheme(
        <View position="absolute" top="200px" left="150px">
          <Tooltip title="A tooltip with some words" placement={placement} hasArrow isOpen>
            <button type="button">Anchor</button>
          </Tooltip>
        </View>
      )
      await vi.waitFor(() => expect(surfaceOf(screen.getByRole('tooltip'))).toBeVisible())
      const surface = surfaceOf(screen.getByRole('tooltip'))
      await vi.waitFor(() => {
        const arrow = surface.querySelector('[aria-hidden="true"]') as HTMLElement
        const anchor = screen.getByRole('button').getBoundingClientRect()
        const box = surface.getBoundingClientRect()
        const point = arrow.getBoundingClientRect()
        const centreX = point.left + point.width / 2
        const centreY = point.top + point.height / 2
        if (placement.startsWith('top') || placement.startsWith('bottom')) {
          expect(Math.abs(centreX - (anchor.left + anchor.width / 2))).toBeLessThanOrEqual(1)
        } else {
          const facing = box.right <= anchor.left + 1 ? box.right : box.left
          expect(Math.abs(centreX - facing)).toBeLessThanOrEqual(1)
          expect(Math.abs(centreY - (anchor.top + anchor.height / 2))).toBeLessThanOrEqual(1)
        }
      })
    }
  )
})
