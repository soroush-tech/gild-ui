import * as binding from '@umber-style/react-native/animated'
import { animated } from '.'

// The animation library is not loaded in the tests: the binding's entry that drives it stands in.
vi.mock('@umber-style/react-native/animated', () => ({ animated: { bind: vi.fn() } }))

describe('animated', () => {
  it('is the motion driver of the binding', () => {
    expect(animated).toBe(binding.animated)
  })
})
