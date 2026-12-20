import { describe, expect, it } from 'vitest'
import { alpha, negate } from '@umber-style/core'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  getDividerColor,
  getDividerShadow,
  getEnclosedPieceStyle,
  tabsEndContentStyles,
  tabsIndicatorShouldForwardProp,
  tabsIndicatorStyles,
  tabsListShouldForwardProp,
  tabsListStyles,
  tabsOverflowButtonStyles,
  tabsOverflowCloseStyles,
  tabsRootStyles,
  tabsShouldForwardProp,
  tabsStartContentStyles,
  type TabsDirection,
  type TabsStyleProps,
} from './Tabs'

// The styles read the theme as the engine hands it over; its real values stand in for the variables.
const theme = darkTheme as unknown as StyleTheme
const thin = darkTheme.borderWidths.thin
const main = darkTheme.palette.primary.main
const line = darkTheme.border.light
// A stand-in for the engine's helpers: each direction's value, written out.
const direction: TabsDirection = {
  dir: (values) => `dir(${values.ltr},${values.rtl})` as never,
  keep: (value) => `keep(${value})` as never,
}
// The live values of the indicator's move, as their references read.
const move = { shift: 'var(--shift)' as never, scale: 'var(--scale)' as never }
const row: TabsStyleProps = {
  variant: 'underline',
  color: 'primary',
  size: 'md',
  orientation: 'horizontal',
  fullWidth: false,
  hasDivider: true,
}

describe('the divider of a row of tabs', () => {
  it('is an inset shadow along the foot of a row, or the end side of a column', () => {
    expect(getDividerShadow(theme, false, 'red', direction)).toBe(`inset 0 ${negate(thin)} 0 red`)
    expect(getDividerShadow(theme, true, 'red', direction)).toBe(
      `dir(inset ${negate(thin)} 0 0 red,inset ${thin} 0 0 red)`
    )
  })

  it('is in the accent in the enclosed look, the light border otherwise', () => {
    expect(getDividerColor(theme, 'enclosed', 'primary')).toBe(main)
    expect(getDividerColor(theme, 'underline', 'primary')).toBe(line)
  })

  it('is drawn piece by piece in the enclosed look only', () => {
    const piece = { ...row, variant: 'enclosed' as const }
    expect(getEnclosedPieceStyle(theme, piece, direction)).toEqual({
      boxShadow: `inset 0 ${negate(thin)} 0 ${main}`,
    })
    expect(getEnclosedPieceStyle(theme, row, direction)).toEqual({})
    expect(getEnclosedPieceStyle(theme, { ...piece, hasDivider: false }, direction)).toEqual({})
  })
})

describe('the styles of Tabs', () => {
  it('keeps the row look and the list props to itself', () => {
    expect(tabsShouldForwardProp('variant')).toBe(false)
    expect(tabsShouldForwardProp('isCentered')).toBe(false)
    expect(tabsShouldForwardProp('role')).toBe(true)
    expect(tabsListShouldForwardProp('isScrolling')).toBe(false)
    expect(tabsListShouldForwardProp('aria-orientation')).toBe(true)
  })

  it('lays the root out along the row, with its divider', () => {
    const root = tabsRootStyles(direction)
    expect(root({ theme, ...row })).toMatchObject({
      display: 'flex',
      flexDirection: 'row',
      boxShadow: `inset 0 ${negate(thin)} 0 ${line}`,
    })
    expect(root({ theme, ...row, orientation: 'vertical', hasDivider: false })).not.toHaveProperty(
      'boxShadow'
    )
    expect(root({ theme, ...row, variant: 'enclosed' })).not.toHaveProperty('boxShadow')
    expect(root({ theme, ...row, variant: 'tonal' })).toMatchObject({
      padding: theme.space[0.5],
      borderRadius: '999px',
      backgroundColor: darkTheme.background.secondary,
    })
  })

  const list = {
    isCentered: false,
    isScrolling: false,
    isFitting: false,
    hasVisibleScrollbar: false,
  }

  it('lays the list out, scrolled, clipped or as it is', () => {
    const styles = tabsListStyles(direction)
    expect(styles({ theme, ...row, ...list })).toMatchObject({
      flexDirection: 'row',
      justifyContent: 'flex-start',
      gap: 0,
    })
    expect(styles({ theme, ...row, ...list, isFitting: true })).toMatchObject({
      overflow: 'hidden',
    })
    expect(styles({ theme, ...row, ...list, isScrolling: true })).toMatchObject({
      overflowX: 'auto',
      overflowY: 'hidden',
      scrollbarWidth: 'none',
    })
    const column = styles({
      theme,
      ...row,
      ...list,
      orientation: 'vertical',
      variant: 'boxed',
      isCentered: true,
      isScrolling: true,
      hasVisibleScrollbar: true,
    })
    expect(column).toMatchObject({
      flexDirection: 'column',
      justifyContent: 'center',
      gap: theme.space[0.5],
      overflowY: 'auto',
    })
    expect(column).not.toHaveProperty('scrollbarWidth')
  })

  it('draws the enclosed divider on through the ends of the list', () => {
    const styles = tabsListStyles(direction)
    const enclosed = { theme, ...row, ...list, variant: 'enclosed' as const }
    expect(styles(enclosed)).toMatchObject({
      '&::before': { flexGrow: 0 },
      '&::after': { flexGrow: 1 },
    })
    expect(styles({ ...enclosed, fullWidth: true })).toMatchObject({ '&::after': { flexGrow: 0 } })
    expect(styles({ ...enclosed, isCentered: true })).toMatchObject({
      '&::before': { flexGrow: 1 },
      '&::after': { flexGrow: 1 },
    })
  })

  it('places the indicator at the foot of a row or the end of a column', () => {
    const indicator = tabsIndicatorStyles(direction)
    expect(indicator({ theme, ...row, ...move })).toMatchObject({
      backgroundColor: main,
      bottom: 0,
      height: theme.borderWidths.base,
    })
    expect(indicator({ theme, ...row, ...move, orientation: 'vertical' })).toMatchObject({
      insetInlineEnd: 0,
      width: theme.borderWidths.base,
    })
  })

  it('moves the indicator by a transform alone, from a box of one pixel at the start edge', () => {
    const indicator = tabsIndicatorStyles(direction)
    const horizontal = indicator({ theme, ...row, ...move })
    const vertical = indicator({ theme, ...row, ...move, orientation: 'vertical' })
    for (const styles of [horizontal, vertical]) {
      expect(styles).toMatchObject({
        position: 'absolute',
        display: 'none',
        transition: 'transform 150ms ease',
        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
      })
      expect(styles).not.toHaveProperty('transformOrigin')
    }
    expect(horizontal).toMatchObject({ insetInlineStart: 0, width: '1px' })
    expect(horizontal).not.toHaveProperty('left')
    expect(vertical).toMatchObject({ top: 0, height: '1px' })
    // Right to left the shift runs the other way, with the plugin or without it.
    expect(horizontal.transform).toBe(
      'dir(translateX(calc(var(--shift) * 1px)) scaleX(var(--scale)),translateX(calc(var(--shift) * -1px)) scaleX(var(--scale)))'
    )
    expect(vertical.transform).toBe('translateY(calc(var(--shift) * 1px)) scaleY(var(--scale))')
  })

  it('keeps the move of the indicator to itself', () => {
    expect(tabsIndicatorShouldForwardProp('shift')).toBe(false)
    expect(tabsIndicatorShouldForwardProp('scale')).toBe(false)
    expect(tabsIndicatorShouldForwardProp('orientation')).toBe(false)
    expect(tabsIndicatorShouldForwardProp('aria-hidden')).toBe(true)
  })

  it("keeps a space between the row's own content and the tabs", () => {
    const start = tabsStartContentStyles(direction)
    const end = tabsEndContentStyles(direction)
    expect(start({ theme, ...row })).toMatchObject({ paddingInlineEnd: theme.space[2] })
    expect(start({ theme, ...row, orientation: 'vertical' })).toMatchObject({
      paddingBlockEnd: theme.space[2],
    })
    expect(end({ theme, ...row })).toMatchObject({ paddingInlineStart: theme.space[2] })
    expect(end({ theme, ...row, orientation: 'vertical' })).toMatchObject({
      paddingBlockStart: theme.space[2],
    })
  })

  it('draws the overflow button as an icon beside a row, a strip across a column', () => {
    const button = tabsOverflowButtonStyles(direction)
    expect(button({ theme, ...row })).toMatchObject({ minWidth: theme.icon.lg })
    expect(button({ theme, ...row, orientation: 'vertical' })).toMatchObject({
      minHeight: theme.space[5],
    })
  })

  it('tints the overflow close button under the pointer', () => {
    expect(tabsOverflowCloseStyles({ theme, color: 'primary' })).toMatchObject({
      '&:hover': { backgroundColor: alpha(main, 0.12) },
    })
  })
})
