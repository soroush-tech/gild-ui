import { popoverClipStyles } from './Popover.styles'

describe('popoverClipStyles', () => {
  it("cuts a phone's content off to the surface's corners, inside its size, and draws nothing on the web", () => {
    expect(popoverClipStyles({ radius: 8 })).toEqual({
      native: { flexShrink: 1, overflow: 'hidden', borderRadius: 8 },
    })
  })
})
