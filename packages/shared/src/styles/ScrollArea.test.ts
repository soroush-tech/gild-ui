import { describe, expect, it } from 'vitest'
import type { LiveValue } from '@umber-style/core'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  scrollAreaRootStyles,
  scrollAreaShouldForwardProp,
  scrollAreaSystemProps,
  scrollAreaThumbShouldForwardProp,
  scrollAreaThumbStyles,
  scrollAreaTrackShouldForwardProp,
  scrollAreaTrackStyles,
  scrollAreaViewportShouldForwardProp,
  scrollAreaViewportStyles,
} from './ScrollArea'

const theme = darkTheme as unknown as StyleTheme
const live = (name: string) => name as unknown as LiveValue

describe('the styles of ScrollArea', () => {
  it('shows the thumbs while the root is hovered or holds the focus', () => {
    expect(scrollAreaRootStyles).toMatchObject({ position: 'relative', display: 'flex' })
    expect(Object.keys(scrollAreaRootStyles).join()).toContain(':focus-within')
  })

  it('scrolls the viewport along its axes, with the native scrollbar off', () => {
    expect(scrollAreaViewportStyles({ axes: 'y' })).toMatchObject({
      overflowX: 'hidden',
      overflowY: 'auto',
      overscrollBehaviorX: 'auto',
      overscrollBehaviorY: 'none',
      scrollbarWidth: 'none',
      '&::-webkit-scrollbar': { display: 'none' },
    })
    expect(scrollAreaViewportStyles({ axes: 'x' })).toMatchObject({
      overflowX: 'auto',
      overflowY: 'hidden',
      overscrollBehaviorX: 'none',
      overscrollBehaviorY: 'auto',
    })
    expect(scrollAreaViewportStyles({ axes: 'both' })).toMatchObject({
      overflowX: 'auto',
      overflowY: 'auto',
    })
  })

  it('puts a track down the end edge or along the bottom, shown while it is dragged', () => {
    expect(scrollAreaTrackStyles({ theme, isDragging: false, axis: 'y' })).toMatchObject({
      position: 'absolute',
      insetInlineEnd: 0,
      width: darkTheme.space[1.25],
      borderInlineStart: `${darkTheme.borderWidths.thin} solid transparent`,
      backgroundColor: 'transparent',
    })
    expect(scrollAreaTrackStyles({ theme, isDragging: true, axis: 'x' })).toMatchObject({
      bottom: 0,
      height: darkTheme.space[1.25],
      borderTop: `${darkTheme.borderWidths.thin} solid ${darkTheme.border.default}`,
      backgroundColor: darkTheme.background.scrollbarTrack,
    })
  })

  it('places the thumb by its live values, and shows it while it is dragged', () => {
    const start = live('var(--start)')
    const size = live('var(--size)')
    expect(scrollAreaThumbStyles({ theme, isShown: false, axis: 'y', start, size })).toMatchObject({
      top: start,
      height: size,
      width: darkTheme.space[0.75],
      opacity: 0,
    })
    expect(scrollAreaThumbStyles({ theme, isShown: true, axis: 'x', start, size })).toMatchObject({
      insetInlineStart: start,
      width: size,
      height: darkTheme.space[0.75],
      backgroundColor: darkTheme.background.scrollbar,
      opacity: 1,
    })
  })

  it('keeps the props of its parts from their elements', () => {
    expect(scrollAreaShouldForwardProp('m')).toBe(false)
    expect(scrollAreaViewportShouldForwardProp('axes')).toBe(false)
    expect(scrollAreaTrackShouldForwardProp('isDragging')).toBe(false)
    expect(scrollAreaThumbShouldForwardProp('isShown')).toBe(false)
    expect(scrollAreaThumbShouldForwardProp('id')).toBe(true)
  })

  it('takes the space and the size props on the root', () => {
    const [space, layout] = scrollAreaSystemProps
    expect(space({ theme, m: 1 })).toEqual({ margin: darkTheme.space[1] })
    expect(layout({ theme, maxHeight: '200px' })).toEqual({ maxHeight: '200px' })
  })
})
