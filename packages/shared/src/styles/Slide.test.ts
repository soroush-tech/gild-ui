import { describe, expect, it } from 'vitest'
import { getSlideMove, getSlideOffset, mirroredSlideDirection, slideStyles } from './Slide'

const rect = { left: 100, top: 50, width: 200, height: 80 }
const window = { width: 1000, height: 600 }
const context = { duration: 200, easing: 'ease' }

describe('the styles of Slide', () => {
  it('moves the box wholly outside the window by each edge', () => {
    expect(getSlideOffset(rect, 'down', false, window)).toBe('translateY(550px)')
    expect(getSlideOffset(rect, 'up', false, window)).toBe('translateY(-130px)')
    expect(getSlideOffset(rect, 'right', false, window)).toBe('translateX(900px)')
    expect(getSlideOffset(rect, 'left', false, window)).toBe('translateX(-300px)')
  })

  it('tells the axis and the distance of the move apart', () => {
    expect(getSlideMove(rect, 'down', false, window)).toEqual({ axis: 'translateY', distance: 550 })
    expect(getSlideMove(rect, 'left', true, window)).toEqual({ axis: 'translateX', distance: 900 })
  })

  it('mirrors left and right in a right-to-left page', () => {
    expect(mirroredSlideDirection).toEqual({ up: 'up', down: 'down', left: 'right', right: 'left' })
    expect(getSlideOffset(rect, 'left', true, window)).toBe('translateX(900px)')
    expect(getSlideOffset(rect, 'up', true, window)).toBe('translateY(-130px)')
  })

  it('draws the child in its place while in', () => {
    expect(slideStyles({ ...context, status: 'entered', offset: 'translateY(9px)' })).toEqual({
      transform: 'none',
      transition: 'transform 200ms ease',
      visibility: undefined,
    })
  })

  it('draws it at the offset while out, none before one is measured, and hides it once out', () => {
    expect(slideStyles({ ...context, status: 'exiting', offset: 'translateY(9px)' })).toMatchObject(
      { transform: 'translateY(9px)', visibility: undefined }
    )
    expect(slideStyles({ ...context, status: 'exited', offset: '' })).toMatchObject({
      transform: undefined,
      visibility: 'hidden',
    })
  })
})
