import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  badgeLabelStyles,
  badgeMarkShouldForwardProp,
  badgeMarkStyles,
  badgeMarkTranslate,
  badgeRootStyles,
  badgeShouldForwardProp,
  badgeShown,
  isBadgeShown,
  resolveBadge,
} from './Badge'

// The styles read the theme as the engine hands it over; its real values stand in for the variables.
const theme = darkTheme as unknown as StyleTheme
const mark = {
  theme,
  variant: 'standard',
  color: 'error',
  anchorOrigin: { vertical: 'top', horizontal: 'end' },
  overlap: 'rectangular',
} as const

describe('what Badge shows', () => {
  it('takes each prop given, else the theme default, else its own', () => {
    expect(resolveBadge({}, {})).toEqual({
      max: 99,
      variant: 'standard',
      color: 'error',
      anchorOrigin: { vertical: 'top', horizontal: 'end' },
      overlap: 'rectangular',
    })
    const theirs = {
      max: 9,
      variant: 'dot',
      color: 'primary',
      anchorOrigin: { vertical: 'bottom', horizontal: 'start' },
      overlap: 'circular',
    } as const
    expect(resolveBadge({}, theirs)).toEqual(theirs)
    expect(resolveBadge({ max: 5 }, theirs).max).toBe(5)
  })

  it('draws a count, never an empty one, a zero only when asked, and a dot always', () => {
    expect(isBadgeShown(3, { variant: 'standard' })).toBe(true)
    expect(isBadgeShown(undefined, {})).toBe(false)
    expect(isBadgeShown(null, {})).toBe(false)
    expect(isBadgeShown('', {})).toBe(false)
    expect(isBadgeShown(0, {})).toBe(false)
    expect(isBadgeShown(0, { shouldShowZero: true })).toBe(true)
    expect(isBadgeShown(undefined, { variant: 'dot' })).toBe(true)
    expect(isBadgeShown(3, { isHidden: true })).toBe(false)
  })

  it('shows a count past max as max+', () => {
    expect(badgeShown(100, 99)).toBe('99+')
    expect(badgeShown(99, 99)).toBe(99)
    expect(badgeShown('new', 99)).toBe('new')
  })
})

describe('the styles of Badge', () => {
  it('places the root and hides the label from the eye', () => {
    expect(badgeRootStyles).toMatchObject({ position: 'relative', display: 'inline-flex' })
    expect(badgeLabelStyles).toMatchObject({ position: 'absolute', width: 1, height: 1 })
    expect(badgeShouldForwardProp('m')).toBe(false)
    expect(badgeMarkShouldForwardProp('anchorOrigin')).toBe(false)
    expect(badgeMarkShouldForwardProp('id')).toBe(true)
  })

  it('draws a count in the colors of its palette, on the end corner', () => {
    expect(badgeMarkStyles(mark)).toMatchObject({
      backgroundColor: darkTheme.palette.error.main,
      color: darkTheme.palette.error.contrastText,
      minWidth: 20,
      height: 20,
      padding: `0 ${darkTheme.space[1]}`,
      top: '0',
      insetInlineEnd: '0',
      insetInlineStart: 'auto',
    })
  })

  it('draws a dot, on the start corner of a circle', () => {
    expect(
      badgeMarkStyles({
        ...mark,
        variant: 'dot',
        overlap: 'circular',
        anchorOrigin: { vertical: 'bottom', horizontal: 'start' },
      })
    ).toMatchObject({
      width: 8,
      height: 8,
      padding: 0,
      bottom: '14%',
      insetInlineStart: '14%',
      insetInlineEnd: 'auto',
    })
  })

  it('pulls itself over its corner, the other way right to left', () => {
    expect(badgeMarkTranslate(mark)).toEqual({
      ltr: 'translate(50%, -50%)',
      rtl: 'translate(-50%, -50%)',
    })
    expect(
      badgeMarkTranslate({ anchorOrigin: { vertical: 'bottom', horizontal: 'start' } })
    ).toEqual({
      ltr: 'translate(-50%, 50%)',
      rtl: 'translate(50%, 50%)',
    })
  })
})
