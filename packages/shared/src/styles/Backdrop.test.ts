import { describe, expect, it } from 'vitest'
import { backdropStyles } from './Backdrop'

describe('the styles of Backdrop', () => {
  it('covers the viewport behind the content and lets the pointer through', () => {
    expect(backdropStyles).toEqual({
      position: 'fixed',
      inset: 0,
      zIndex: -1,
      pointerEvents: 'none',
    })
  })
})
