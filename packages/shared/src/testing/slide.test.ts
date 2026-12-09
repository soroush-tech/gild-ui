import { describe, it, expect } from 'vitest'
import { slideBox, slideOffsets, slideRect } from './slide'

describe('slide', () => {
  it('gives the box of the node, and the transforms that take it out of the window', () => {
    expect(slideBox).toMatchObject({ right: 300, bottom: 130, x: 100, y: 50 })
    expect(slideBox.toJSON()).toEqual({})
    expect(slideOffsets()).toEqual({
      down: `translateY(${window.innerHeight - 50}px)`,
      up: 'translateY(-130px)',
      right: `translateX(${window.innerWidth - 100}px)`,
      left: 'translateX(-300px)',
    })
    expect(slideRect.width).toBe(200)
  })
})
