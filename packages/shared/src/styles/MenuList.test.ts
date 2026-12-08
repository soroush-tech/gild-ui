import { describe, expect, it } from 'vitest'
import { negate } from '@umber-style/core'
import { darkTheme, type StyleTheme } from '../theme/themes'
import { menuListShouldForwardProp, menuListStyles, menuListSystemProps } from './MenuList'
import { menuDividerStyles } from './MenuDivider'

const theme = darkTheme as unknown as StyleTheme

describe('the styles of MenuList', () => {
  it('draws a list with no bullets, outlined when it takes the focus itself', () => {
    expect(menuListStyles({ theme })).toEqual({
      listStyle: 'none',
      margin: 0,
      paddingLeft: 0,
      paddingRight: 0,
      paddingTop: darkTheme.space[0.5],
      paddingBottom: darkTheme.space[0.5],
      outline: 'none',
      '&:focus-visible': {
        outline: `${darkTheme.borderWidths.base} solid ${darkTheme.palette.primary.main}`,
        outlineOffset: negate(darkTheme.borderWidths.base),
      },
    })
  })

  it('keeps the style props to itself, and reads `size` as no width', () => {
    expect(menuListShouldForwardProp('p')).toBe(false)
    expect(menuListShouldForwardProp('id')).toBe(true)
    const [space, layout] = menuListSystemProps
    expect(space({ theme: darkTheme, p: 1 })).toEqual({ padding: darkTheme.space[1] })
    expect(layout({ theme: theme, size: 'lg', width: '100%' })).toEqual({ width: '100%' })
  })
})

describe('the styles of MenuDivider', () => {
  it('draws a thin line between groups of rows', () => {
    expect(menuDividerStyles({ theme })).toEqual({
      listStyle: 'none',
      height: 0,
      marginTop: darkTheme.space[0.5],
      marginBottom: darkTheme.space[0.5],
      borderTopWidth: darkTheme.borderWidths.thin,
      borderTopStyle: 'solid',
      borderTopColor: darkTheme.border.light,
    })
  })
})
