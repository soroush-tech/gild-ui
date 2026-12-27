import { I18nManager } from 'react-native'
import { isLeftMirrored } from './leftSide'

afterEach(() => vi.restoreAllMocks())

describe('isLeftMirrored', () => {
  it('is false from left to right', () => {
    expect(isLeftMirrored()).toBe(false)
  })

  it('is true in a right-to-left app that swaps left and right, and false in one that does not', () => {
    const constants = vi.spyOn(I18nManager, 'getConstants')
    constants.mockReturnValue({ isRTL: true, doLeftAndRightSwapInRTL: true })
    expect(isLeftMirrored()).toBe(true)
    constants.mockReturnValue({ isRTL: true, doLeftAndRightSwapInRTL: false })
    expect(isLeftMirrored()).toBe(false)
  })
})
