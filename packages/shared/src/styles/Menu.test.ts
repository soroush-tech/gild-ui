import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  contextMenuRootStyles,
  menuPaperElevation,
  menuPaperLook,
  menuPaperShouldForwardProp,
  menuPaperStyles,
  menuRootStyles,
} from './Menu'

const theme = darkTheme as unknown as StyleTheme
const pin = <T extends string | number>(value: T) => `pinned(${value})` as T

describe('the styles of Menu', () => {
  it('shrink-wraps the trigger, and lays nothing out round a target', () => {
    expect(menuRootStyles).toEqual({ display: 'inline-flex' })
    expect(contextMenuRootStyles).toEqual({ display: 'contents' })
  })

  it('keeps its own props off the surface', () => {
    for (const prop of ['elevation', 'layer', 'margin', 'borderRadius'])
      expect(menuPaperShouldForwardProp(prop)).toBe(false)
    expect(menuPaperShouldForwardProp('id')).toBe(true)
  })

  it('draws the surface on its layer, in the paper background', () => {
    expect(menuPaperLook({ theme, elevation: 8, layer: 'modal', margin: 16 })).toEqual({
      zIndex: darkTheme.zOrder.modal,
      minWidth: '10rem',
      backgroundColor: darkTheme.background.paper,
      borderRadius: '0px',
    })
  })

  it('fixes the surface in the window, as high as the margin lets it, hidden until placed', () => {
    expect(
      menuPaperStyles(pin)({ theme, elevation: 8, layer: 'modal', margin: 16, borderRadius: 'md' })
    ).toMatchObject({
      position: 'fixed',
      top: 0,
      left: 'pinned(0)',
      maxHeight: 'calc(100vh - 32px)',
      overflowY: 'auto',
      borderRadius: darkTheme.radii.md,
      visibility: 'hidden',
    })
    expect(menuPaperStyles()({ theme, elevation: 8, layer: 'modal', margin: 8 })).toMatchObject({
      left: 0,
      maxHeight: 'calc(100vh - 16px)',
    })
  })

  it('casts the shadow of its elevation', () => {
    expect(menuPaperElevation({ theme: darkTheme, elevation: 8 })).toEqual({
      boxShadow: darkTheme.shadows[8],
    })
  })
})
