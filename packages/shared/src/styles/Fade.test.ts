import { describe, expect, it } from 'vitest'
import { fadeStyles } from './Fade'

const context = { duration: 200, easing: 'ease' }

describe('the styles of Fade', () => {
  it('shows the child by its opacity while in', () => {
    expect(fadeStyles({ ...context, status: 'entering' })).toEqual({
      opacity: 1,
      transition: 'opacity 200ms ease',
      visibility: undefined,
    })
    expect(fadeStyles({ ...context, status: 'entered' }).opacity).toBe(1)
  })

  it('fades it out, and hides it once out', () => {
    expect(fadeStyles({ ...context, status: 'exiting' })).toMatchObject({
      opacity: 0,
      visibility: undefined,
    })
    expect(fadeStyles({ ...context, status: 'exited' })).toMatchObject({
      opacity: 0,
      visibility: 'hidden',
    })
  })
})
