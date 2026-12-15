import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  TAB_SCROLL_CHEVRONS,
  tabScrollButtonShouldForwardProp,
  tabScrollButtonStyles,
} from './TabScrollButton'

const theme = darkTheme as unknown as StyleTheme
const styles = tabScrollButtonStyles({ dir: (values) => `dir(${values.rtl})` as never })
const button = {
  theme,
  isVertical: false,
  textColor: 'primary' as const,
  isHidden: false,
  shouldShowOnMobile: false,
  divider: { boxShadow: 'line' },
}

describe('the styles of TabScrollButton', () => {
  it('keeps its own props to itself', () => {
    expect(tabScrollButtonShouldForwardProp('isHidden')).toBe(false)
    expect(tabScrollButtonShouldForwardProp('disabled')).toBe(true)
  })

  it('points its chevron the way it scrolls', () => {
    expect(TAB_SCROLL_CHEVRONS.horizontal.start).toBe('chevron_left')
    expect(TAB_SCROLL_CHEVRONS.vertical.end).toBe('expand_more')
  })

  it('is as wide as an icon beside a row, mirrored right to left, and gone on a phone', () => {
    expect(styles(button)).toMatchObject({
      boxShadow: 'line',
      minWidth: theme.icon.lg,
      color: darkTheme.text.primary,
      visibility: 'visible',
      '& svg': { transform: 'dir(scaleX(-1))' },
      [theme.breakpoints.down('sm')]: { display: 'none' },
    })
  })

  it('is a strip across a column, hidden at an end, and kept on a phone when asked', () => {
    const column = styles({ ...button, isVertical: true, isHidden: true, shouldShowOnMobile: true })
    expect(column).toMatchObject({ minHeight: theme.space[5], visibility: 'hidden' })
    expect(column).not.toHaveProperty('& svg')
    expect(column).not.toHaveProperty(theme.breakpoints.down('sm'))
  })
})
