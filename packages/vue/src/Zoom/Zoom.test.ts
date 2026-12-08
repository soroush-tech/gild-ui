import { child, describeTransition, mountTransition } from '../testing/transition'
import { Zoom } from '.'

describeTransition('Zoom', Zoom, {
  out: { transform: 'scale(0)' },
  shown: { transform: 'none' },
  properties: ['transform'],
})

describe('Zoom', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('scales alone, and never fades its child', async () => {
    await mountTransition(Zoom, { isShown: true, shouldAppear: false })
    expect(child().style.opacity).toBe('')
  })
})
