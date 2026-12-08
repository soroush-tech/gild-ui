import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  snackbarActionStyles,
  snackbarAnchorDefault,
  snackbarContentShouldForwardProp,
  snackbarContentStyles,
  snackbarMessageStyles,
  snackbarRootShouldForwardProp,
  snackbarRootStyles,
} from './Snackbar'

const theme = darkTheme as unknown as StyleTheme

describe('the styles of Snackbar', () => {
  it('sits at the bottom of the start side by default', () => {
    expect(snackbarAnchorDefault).toEqual({ vertical: 'bottom', horizontal: 'start' })
  })

  it('places the root in its corner, on its layer, letting the pointer through', () => {
    expect(
      snackbarRootStyles({ theme, anchorOrigin: snackbarAnchorDefault, layer: 'snackbar' })
    ).toEqual({
      position: 'fixed',
      zIndex: darkTheme.zOrder.snackbar,
      display: 'flex',
      pointerEvents: 'none',
      bottom: darkTheme.space[3],
      insetInlineStart: darkTheme.space[3],
    })
    expect(
      snackbarRootStyles({
        theme,
        anchorOrigin: { vertical: 'top', horizontal: 'end' },
        layer: 'modal',
      })
    ).toMatchObject({ top: darkTheme.space[3], insetInlineEnd: darkTheme.space[3] })
    expect(
      snackbarRootStyles({
        theme,
        anchorOrigin: { vertical: 'top', horizontal: 'center' },
        layer: 'modal',
      })
    ).toMatchObject({ left: 0, right: 0, justifyContent: 'center' })
  })

  it('draws the surface in its shape and colors, with the defaults of the theme', () => {
    expect(snackbarContentStyles({ theme, shape: 'square' })).toMatchObject({
      borderRadius: 0,
      boxShadow: darkTheme.shadows[6],
      backgroundColor: darkTheme.background.modal,
      color: darkTheme.text.initial,
      pointerEvents: 'auto',
    })
    expect(
      snackbarContentStyles({
        theme,
        shape: 'rounded',
        borderRadius: 'md',
        bg: 'paper',
        textColor: 'secondary',
      })
    ).toMatchObject({
      borderRadius: darkTheme.radii.md,
      backgroundColor: darkTheme.background.paper,
      color: darkTheme.text.secondary,
    })
  })

  it('gives the message the room and the action the end', () => {
    expect(snackbarMessageStyles({ theme })).toMatchObject({ flex: 1, minWidth: 0 })
    expect(snackbarActionStyles({ theme })).toMatchObject({ marginInlineStart: 'auto' })
  })

  it('keeps its own props from the elements', () => {
    expect(snackbarRootShouldForwardProp('anchorOrigin')).toBe(false)
    expect(snackbarRootShouldForwardProp('layer')).toBe(false)
    for (const name of ['shape', 'borderRadius', 'bg', 'textColor']) {
      expect(snackbarContentShouldForwardProp(name)).toBe(false)
    }
    expect(snackbarContentShouldForwardProp('id')).toBe(true)
  })
})
