import { TOUCH_TARGET, touchSlop } from './touch'

describe('hybrid/touch', () => {
  it('grows a small pressable to a fingertip on each side, evenly round it', () => {
    expect(touchSlop(16)).toEqual({ top: 14, bottom: 14, left: 14, right: 14 })
    expect(touchSlop(44, 20)).toEqual({ top: 12, bottom: 12, left: 0, right: 0 })
    const { left, right, top, bottom } = touchSlop(9, 31)
    expect(9 + left + right).toBe(TOUCH_TARGET)
    expect(31 + top + bottom).toBe(TOUCH_TARGET)
  })

  it('grows nothing that is a fingertip already', () => {
    expect(touchSlop(48, 60)).toEqual({ top: 0, bottom: 0, left: 0, right: 0 })
  })
})
