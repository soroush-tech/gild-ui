import { describe, expect, it } from 'vitest'
import { zoomOutScale, zoomStyles } from './Zoom'

const context = { duration: 200, easing: 'ease' }

describe('the styles of Zoom', () => {
  it('draws the child at its size while in', () => {
    expect(zoomStyles({ ...context, status: 'entering' })).toEqual({
      transform: 'none',
      transition: 'transform 200ms ease',
      visibility: undefined,
    })
  })

  it('scales it to nothing while out, and hides it once out', () => {
    expect(zoomOutScale).toBe(0)
    expect(zoomStyles({ ...context, status: 'exiting' }).transform).toBe('scale(0)')
    expect(zoomStyles({ ...context, status: 'exited' }).visibility).toBe('hidden')
  })
})
