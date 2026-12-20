import { overlay } from '../../test/overlay'
import { I18nManager } from '../../test/phoneSystem'
import { platform } from '../../test/platform'
import { byLeftSide } from '.'

afterEach(() => {
  overlay.setLtr()
  vi.restoreAllMocks()
})

describe('byLeftSide', () => {
  it('gives the value from the left, from left to right', () => {
    expect(byLeftSide('left', 'right')).toBe('left')
  })

  it("gives the value from the right in a phone's right-to-left app, never on the web, whose page direction leaves `left` alone", () => {
    overlay.setRtl()
    expect(byLeftSide('left', 'right')).toBe(platform.select({ web: 'left', native: 'right' }))
  })

  it('gives the value from the left in a right-to-left app that turned the swap of left and right off', () => {
    overlay.setRtl()
    vi.spyOn(I18nManager, 'getConstants').mockReturnValue({
      isRTL: true,
      doLeftAndRightSwapInRTL: false,
    })
    expect(byLeftSide('left', 'right')).toBe('left')
  })
})
