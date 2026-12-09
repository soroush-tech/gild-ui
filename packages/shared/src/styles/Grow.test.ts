import { describe, expect, it } from 'vitest'
import { growOutScale, growStyles } from './Grow'

const context = { duration: 200, easing: 'ease' }

describe('the styles of Grow', () => {
  it('draws the child at its size and opaque while in', () => {
    expect(growStyles({ ...context, status: 'entered' })).toEqual({
      opacity: 1,
      transform: 'none',
      transition: 'opacity 200ms ease, transform 200ms ease',
      visibility: undefined,
    })
  })

  it('draws it three quarters of its size and clear while out, and hides it once out', () => {
    expect(growOutScale).toBe(0.75)
    expect(growStyles({ ...context, status: 'exiting' })).toMatchObject({
      opacity: 0,
      transform: 'scale(0.75)',
      visibility: undefined,
    })
    expect(growStyles({ ...context, status: 'exited' }).visibility).toBe('hidden')
  })
})
