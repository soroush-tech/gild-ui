import { describe, expect, it } from 'vitest'
import { alpha } from '@umber-style/core'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  navLinkLabelStyles,
  navLinkNoteStyles,
  navLinkRootStyles,
  navLinkShouldForwardProp,
} from './NavLink'

const theme = darkTheme as unknown as StyleTheme

describe('the styles of NavLink', () => {
  it('fills the current page with its color and washes a hover', () => {
    const { main } = darkTheme.palette.secondary
    expect(navLinkRootStyles({ theme, isCurrent: true, accent: 'secondary' })).toMatchObject({
      fontWeight: 600,
      backgroundColor: alpha(main, 0.28),
      '&:hover': { backgroundColor: alpha(main, 0.28) },
      '&:focus-visible': { outline: `2px solid ${main}`, outlineOffset: -2 },
    })
    expect(navLinkRootStyles({ theme, isCurrent: false, accent: 'primary' })).toMatchObject({
      display: 'flex',
      color: darkTheme.text.initial,
      textDecoration: 'none',
      fontWeight: 400,
      backgroundColor: 'transparent',
      '&:hover': { backgroundColor: alpha(darkTheme.palette.primary.main, 0.1) },
    })
  })

  it('gives the name the room of the row, and the note a small secondary text', () => {
    expect(navLinkLabelStyles).toEqual({ flex: '1 1 auto', minWidth: 0 })
    expect(navLinkNoteStyles({ theme })).toEqual({
      flexShrink: 0,
      fontSize: darkTheme.fontSizes[0],
      color: darkTheme.text.secondary,
    })
  })

  it('keeps its own props off the element', () => {
    expect(navLinkShouldForwardProp('isCurrent')).toBe(false)
    expect(navLinkShouldForwardProp('accent')).toBe(false)
    expect(navLinkShouldForwardProp('href')).toBe(true)
  })
})
