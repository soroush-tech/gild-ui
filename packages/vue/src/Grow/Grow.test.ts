import { child, describeTransition, mountTransition } from '../testing/transition'
import { Grow } from '.'

describeTransition('Grow', Grow, {
  out: { opacity: '0', transform: 'scale(0.75)' },
  shown: { opacity: '1', transform: 'none' },
  properties: ['opacity', 'transform'],
})

describe('Grow', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('fades as it scales', async () => {
    await mountTransition(Grow)
    expect(child().style.opacity).toBe('0')
    expect(child().style.transform).toBe('scale(0.75)')
  })
})
