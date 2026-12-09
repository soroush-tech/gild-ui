import { describe, expect, it } from 'vitest'
import {
  collapseInnerStyles,
  collapsePartShouldForwardProp,
  collapseRootStyles,
  collapseShouldForwardProp,
  collapseSizeOf,
  collapseWrapperStyles,
} from './Collapse'

const root = {
  duration: 200,
  easing: 'ease',
  orientation: 'vertical' as const,
  collapsedSize: '0px',
}

describe('the styles of Collapse', () => {
  it('moves its height, or - horizontal - its width', () => {
    expect(collapseSizeOf('vertical')).toBe('height')
    expect(collapseSizeOf('horizontal')).toBe('width')
  })

  it('keeps no size of its own while open', () => {
    expect(collapseRootStyles({ ...root, status: 'entered' })).toEqual({
      overflow: 'hidden',
      transition: 'height 200ms ease',
    })
  })

  it('keeps its collapsed size closed, and is hidden when that is nothing', () => {
    expect(collapseRootStyles({ ...root, status: 'exited' })).toEqual({
      overflow: 'hidden',
      transition: 'height 200ms ease',
      height: '0px',
      visibility: 'hidden',
    })
    expect(collapseRootStyles({ ...root, status: 'exited', collapsedSize: '40px' })).toEqual({
      overflow: 'hidden',
      transition: 'height 200ms ease',
      height: '40px',
    })
  })

  it('is as wide as its content open, horizontal, and keeps its collapsed width closed', () => {
    const horizontal = { ...root, orientation: 'horizontal' as const }
    expect(collapseRootStyles({ ...horizontal, status: 'entering' })).toEqual({
      overflow: 'hidden',
      transition: 'width 200ms ease',
      width: 'max-content',
    })
    expect(collapseRootStyles({ ...horizontal, status: 'exited' })).toMatchObject({
      width: '0px',
      visibility: 'hidden',
    })
  })

  it('lays the wrapper and the inner box out along the way it opens', () => {
    expect(collapseWrapperStyles({ orientation: 'vertical' })).toEqual({
      display: 'flex',
      width: '100%',
    })
    expect(collapseWrapperStyles({ orientation: 'horizontal' })).toEqual({
      display: 'flex',
      height: '100%',
      width: 'max-content',
    })
    expect(collapseInnerStyles({ orientation: 'vertical' })).toEqual({ width: '100%' })
    expect(collapseInnerStyles({ orientation: 'horizontal' })).toEqual({ height: '100%' })
  })

  it('keeps its own props from the elements', () => {
    for (const prop of ['status', 'duration', 'easing', 'orientation', 'collapsedSize']) {
      expect(collapseShouldForwardProp(prop)).toBe(false)
    }
    expect(collapseShouldForwardProp('id')).toBe(true)
    expect(collapsePartShouldForwardProp('orientation')).toBe(false)
    expect(collapsePartShouldForwardProp('id')).toBe(true)
  })
})
