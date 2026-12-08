import { describe, expect, it } from 'vitest'
import { darkTheme } from '../theme/themes'
import {
  popoverMargin,
  popoverOriginDefault,
  popoverPositionerShouldForwardProp,
  popoverPositionerStyles,
  popoverSurfaceStyles,
} from './Popover'

describe('the styles of Popover', () => {
  it('places both origins at the top of the start side by default', () => {
    expect(popoverOriginDefault).toEqual({ vertical: 'top', horizontal: 'left' })
  })

  it('hides the positioner until it is placed', () => {
    expect(popoverPositionerStyles({ isPositioned: false })).toEqual({
      position: 'absolute',
      opacity: 0,
    })
    expect(popoverPositionerStyles({ isPositioned: true })).toEqual({ position: 'absolute' })
    expect(popoverPositionerShouldForwardProp('isPositioned')).toBe(false)
    expect(popoverPositionerShouldForwardProp('id')).toBe(true)
  })

  it('lets the surface scroll and keeps it inside the window', () => {
    expect(popoverSurfaceStyles).toMatchObject({
      overflowY: 'auto',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: 'calc(100vh - 32px)',
    })
  })

  it('resolves the margin token to pixels, or none', () => {
    expect(popoverMargin(darkTheme, 2)).toBe(Number.parseFloat(String(darkTheme.space[2])))
    expect(popoverMargin(darkTheme, null)).toBeNull()
  })
})
