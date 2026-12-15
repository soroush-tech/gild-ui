import { describe, expect, it } from 'vitest'
import { createTheme } from '@gild-ui/core/theme'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  appBarBlur,
  appBarColor,
  appBarElevation,
  appBarLayout,
  appBarPadding,
  appBarShouldForwardProp,
  appBarStyles,
  appBarSystemProps,
  appBarZOrder,
} from './AppBar'

// The styles read the theme as the engine hands it over; its real values stand in for the variables.
const theme = darkTheme as unknown as StyleTheme
const [base, elevation, size] = appBarStyles

describe('the styles of AppBar', () => {
  it('fills the width without shrinking, with the shadow of its elevation', () => {
    expect(base).toEqual({ flexShrink: 0, width: '100%' })
    expect(elevation).toBe(appBarElevation)
    expect(appBarElevation({ theme: darkTheme, elevation: 4 })).toEqual({
      boxShadow: darkTheme.shadows[4],
    })
  })

  it('takes the padding and font size of its size, the default size of the theme when none is given', () => {
    const md = darkTheme.sizes.md
    expect(size({ theme })).toEqual({
      paddingTop: darkTheme.space[md.paddingTop],
      paddingBottom: darkTheme.space[md.paddingBottom],
      paddingLeft: darkTheme.space[md.paddingLeft],
      paddingRight: darkTheme.space[md.paddingRight],
      fontSize: darkTheme.fontSizes[md.fontSize],
    })
    const sm = darkTheme.sizes.sm
    expect(appBarPadding({ theme, size: 'sm' })).toEqual({
      paddingTop: darkTheme.space[sm.paddingTop],
      paddingBottom: darkTheme.space[sm.paddingBottom],
      paddingLeft: darkTheme.space[sm.paddingLeft],
      paddingRight: darkTheme.space[sm.paddingRight],
    })
    const large = createTheme(darkTheme, { defaults: { size: 'lg' } }) as unknown as StyleTheme
    expect(appBarPadding({ theme: large }).paddingTop).toBe(
      darkTheme.space[darkTheme.sizes.lg.paddingTop]
    )
  })

  it('blurs what is behind it when asked', () => {
    expect(appBarBlur({ theme, blur: true })).toEqual({
      backdropFilter: `blur(${darkTheme.blur})`,
      WebkitBackdropFilter: `blur(${darkTheme.blur})`,
    })
    expect(appBarBlur({ theme })).toBeUndefined()
  })

  it('sits above the page, takes its color from theme.background and keeps its own props from the element', () => {
    expect(appBarZOrder({ theme })).toEqual({ zIndex: darkTheme.zOrder.appBar })
    expect(appBarColor({ theme: darkTheme, color: 'paper' })).toEqual({
      backgroundColor: darkTheme.background.paper,
    })
    expect(appBarSystemProps).toContain(appBarZOrder)
    expect(appBarShouldForwardProp('blur')).toBe(false)
    expect(appBarShouldForwardProp('id')).toBe(true)
  })

  it('leaves its size out of the layout props, whose own `size` is a width and a height', () => {
    expect(appBarLayout({ theme, size: 'lg', width: '50%' })).toEqual({ width: '50%' })
    expect(appBarSystemProps).toContain(appBarLayout)
  })
})
