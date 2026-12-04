import { resetForTests } from '@umber-style/react/testing'
import { page as browser } from 'vitest/browser'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { baseTheme } from '@gild-ui/core/theme'
import { Badge } from '../Badge'
import { Breadcrumbs } from '../Breadcrumbs'
import { configure, rtl } from '../engine'
import { Icon } from '../Icon'
import { MenuList } from '../Menu/MenuList'
import { MenuItem } from '../MenuItem'
import { PaginationItem } from '../Pagination'
import { RangeInput } from '../RangeInput'
import { TabScrollButton } from '../Tabs'
import { TransferList } from '../TransferList'
import { renderWithTheme } from '../utils/test/renderWithTheme'

// What a component of the library turns or pulls the other way in a right-to-left page, measured
// where the browser draws it: the same in both directions with the plugin and without it.

const find = (selector: string) => document.querySelector(selector) as Element
const transformOf = (selector: string) => getComputedStyle(find(selector)).transform
// The horizontal translation of a computed `matrix(a, b, c, d, x, y)`.
const shiftOf = (selector: string) => Number(transformOf(selector).split(',')[4])

const page = (
  <>
    <Badge badgeContent={3}>x</Badge>
    <RangeInput aria-label="Volume" marks={[{ value: 10, label: 'ten' }]} />
    <Breadcrumbs separator={<Icon name="chevron_right" />}>
      <a href="#one">One</a>
      <a href="#two">Two</a>
    </Breadcrumbs>
    <MenuList aria-label="Branch">
      <MenuItem submenu={[<MenuItem key="main">main</MenuItem>]}>Switch</MenuItem>
    </MenuList>
    <TransferList
      items={[{ value: 'a', label: 'Apple' }]}
      leftLabel="Choices"
      rightLabel="Chosen"
      moveAllRightLabel="Move all right"
      moveRightLabel="Move right"
      moveLeftLabel="Move left"
      moveAllLeftLabel="Move all left"
    />
    <TabScrollButton direction="end" orientation="horizontal" />
    <PaginationItem type="next" />
  </>
)

const glyphs = [
  '[class*="soroush-BreadcrumbsSeparator"] svg',
  '[class*="soroush-MenuItemSubmenuIcon"]',
  '[class*="soroush-TransferListIcon"]',
  '[class*="ScrollButton"] svg',
  '[class*="soroush-PaginationItem"] svg',
]

describe.each([
  ['ltr', false],
  ['rtl', false],
  ['ltr', true],
  ['rtl', true],
] as const)(
  'the parts of a component that point along a %s page, with the plugin: %s',
  (dir, hasPlugin) => {
    // Wide enough for the scroll buttons of a row of tabs, which give their room up on a phone.
    beforeAll(async () => {
      await browser.viewport(1280, 800)
    })
    afterEach(() => {
      document.documentElement.removeAttribute('dir')
    })
    afterAll(() => {
      resetForTests()
      configure({ serverTheme: baseTheme })
    })

    const show = () => {
      resetForTests()
      configure({ serverTheme: baseTheme, ...(hasPlugin && { plugins: [rtl()] }) })
      document.documentElement.dir = dir
      renderWithTheme(page)
    }

    it.each(glyphs)('turns %s around right to left only', (selector) => {
      show()
      expect(transformOf(selector)).toBe(dir === 'rtl' ? 'matrix(-1, 0, 0, 1, 0, 0)' : 'none')
    })

    it('pulls a badge over its end corner, and centres the label of a mark on its point', () => {
      show()
      const sign = dir === 'rtl' ? -1 : 1
      expect(Math.sign(shiftOf('[class*="soroush-BadgeMark"]'))).toBe(sign)
      expect(Math.sign(shiftOf('[class*="soroush-RangeInputMarkLabel"]'))).toBe(-sign)
    })
  }
)
