import { describe, expect, it } from 'vitest'
import {
  collapseInnerStyles,
  collapsePartShouldForwardProp,
  collapseRootStyles,
  collapseShouldForwardProp,
  collapseSizeOf,
  collapseWrapperStyles,
  isCollapsedToNothing,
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

  it('tells a collapsed size of nothing', () => {
    expect(isCollapsedToNothing('0px')).toBe(true)
    expect(isCollapsedToNothing(0)).toBe(true)
    expect(isCollapsedToNothing('40px')).toBe(false)
  })

  it('opens its one track to the content while it enters and once it is in', () => {
    for (const status of ['entering', 'entered'] as const) {
      expect(collapseRootStyles({ ...root, status })).toEqual({
        display: 'grid',
        overflow: 'hidden',
        gridTemplateRows: '1fr',
        transition: 'grid-template-rows 200ms ease',
      })
    }
  })

  it('closes its track to nothing while it exits and once it is out', () => {
    for (const status of ['exiting', 'exited'] as const) {
      expect(collapseRootStyles({ ...root, status })).toMatchObject({ gridTemplateRows: '0fr' })
    }
  })

  it('moves its column, horizontal, as wide as its track', () => {
    const horizontal = { ...root, orientation: 'horizontal' as const }
    expect(collapseRootStyles({ ...horizontal, status: 'entering' })).toEqual({
      display: 'grid',
      overflow: 'hidden',
      width: 'max-content',
      gridTemplateColumns: '1fr',
      transition: 'grid-template-columns 200ms ease',
    })
    expect(collapseRootStyles({ ...horizontal, status: 'exited' })).toMatchObject({
      gridTemplateColumns: '0fr',
    })
  })

  it('keeps the collapsed size as the least size of the wrapper, its inner box at its content', () => {
    expect(collapseWrapperStyles({ orientation: 'vertical', collapsedSize: '40px' })).toEqual({
      display: 'flex',
      alignItems: 'flex-start',
      width: '100%',
      minHeight: '40px',
    })
    expect(collapseWrapperStyles({ orientation: 'horizontal', collapsedSize: '0px' })).toEqual({
      display: 'flex',
      height: '100%',
      minWidth: '0px',
    })
    expect(collapseInnerStyles({ orientation: 'vertical' })).toEqual({ width: '100%' })
    expect(collapseInnerStyles({ orientation: 'horizontal' })).toEqual({
      height: '100%',
      width: 'max-content',
      flexShrink: 0,
    })
  })

  it('keeps its own props from the elements', () => {
    for (const prop of ['status', 'duration', 'easing', 'orientation', 'collapsedSize']) {
      expect(collapseShouldForwardProp(prop)).toBe(false)
    }
    expect(collapseShouldForwardProp('id')).toBe(true)
    expect(collapsePartShouldForwardProp('orientation')).toBe(false)
    expect(collapsePartShouldForwardProp('collapsedSize')).toBe(false)
    expect(collapsePartShouldForwardProp('id')).toBe(true)
  })
})
