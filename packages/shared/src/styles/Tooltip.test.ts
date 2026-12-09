import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  tooltipArrowShouldForwardProp,
  tooltipArrowStyles,
  tooltipDescriptionStyles,
  tooltipSurfaceLook,
  tooltipSurfaceShouldForwardProp,
  tooltipSurfaceStyles,
  tooltipTargetStyles,
} from './Tooltip'

const theme = darkTheme as unknown as StyleTheme
const pin = <T extends string | number>(value: T) => `pinned(${value})` as T

describe('the styles of Tooltip', () => {
  it('keeps its own props off the surface and the arrow', () => {
    for (const prop of ['layer', 'isInteractive', 'borderRadius', 'bg', 'textColor'])
      expect(tooltipSurfaceShouldForwardProp(prop)).toBe(false)
    expect(tooltipSurfaceShouldForwardProp('id')).toBe(true)
    expect(tooltipArrowShouldForwardProp('side')).toBe(false)
    expect(tooltipArrowShouldForwardProp('offset')).toBe(false)
    expect(tooltipArrowShouldForwardProp('id')).toBe(true)
  })

  it('draws the surface on its layer, in the modal background and the initial text by default', () => {
    expect(tooltipSurfaceLook({ theme, layer: 'tooltip', isInteractive: true })).toMatchObject({
      zIndex: darkTheme.zOrder.tooltip,
      padding: `${darkTheme.space[0.5]} ${darkTheme.space[1]}`,
      boxShadow: darkTheme.shadows[4],
      backgroundColor: darkTheme.background.modal,
      color: darkTheme.text.initial,
      fontSize: darkTheme.fontSizes[0],
    })
    expect(
      tooltipSurfaceLook({
        theme,
        layer: 'modal',
        isInteractive: true,
        bg: 'paper',
        textColor: 'secondary',
        borderRadius: 'md',
      })
    ).toMatchObject({
      zIndex: darkTheme.zOrder.modal,
      backgroundColor: darkTheme.background.paper,
      color: darkTheme.text.secondary,
      borderRadius: darkTheme.radii.md,
    })
  })

  it('fixes the surface in the window, hidden until placed, pinned to its left', () => {
    const styles = tooltipSurfaceStyles(pin)({ theme, layer: 'tooltip', isInteractive: true })
    expect(styles).toMatchObject({
      position: 'fixed',
      top: 0,
      left: 'pinned(0)',
      visibility: 'hidden',
      maxWidth: '20rem',
      overflowWrap: 'break-word',
    })
    expect(styles).not.toHaveProperty('pointerEvents')
    expect(tooltipSurfaceStyles()({ theme, layer: 'tooltip', isInteractive: false })).toMatchObject(
      { pointerEvents: 'none', left: 0 }
    )
  })

  it('hides the description and lays the target out round its child', () => {
    expect(tooltipDescriptionStyles).toMatchObject({ position: 'absolute', width: 1, height: 1 })
    expect(tooltipTargetStyles).toEqual({ display: 'inline-grid' })
  })

  it('puts the arrow on the edge that faces the child, its offset along it', () => {
    expect(tooltipArrowStyles(pin)({ side: 'top', offset: 20 })).toMatchObject({
      position: 'absolute',
      width: 8,
      height: 8,
      bottom: -4,
      left: 'pinned(16)',
      transform: 'rotate(45deg)',
    })
    expect(tooltipArrowStyles()({ side: 'bottom', offset: 20 })).toMatchObject({
      top: -4,
      left: 16,
    })
    expect(tooltipArrowStyles(pin)({ side: 'left', offset: 10 })).toMatchObject({
      right: 'pinned(-4)',
      top: 6,
    })
    expect(tooltipArrowStyles()({ side: 'right', offset: 10 })).toMatchObject({ left: -4, top: 6 })
  })
})
