import { h, reactive } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { View } from '../View'
import { mountThemed } from '../testing/css'
import {
  child,
  describeTransition,
  mountTransition,
  plainChild,
  settle,
  tick,
} from '../testing/transition'
import { Slide } from '.'
import { slideBox, slideOffsets } from '@gild-ui/shared/testing/slide'

describeTransition('Slide', Slide, {
  out: {},
  shown: { transform: 'none' },
  properties: ['transform'],
})

const offsets = slideOffsets()
const standard = darkTheme.transitions.duration.standard

describe('Slide', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(slideBox)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it.each(Object.entries(offsets))(
    'leaves the window by its %s edge',
    async (direction, offset) => {
      const { props } = await mountTransition(Slide, {
        direction,
        isShown: true,
        shouldAppear: false,
      })
      props.isShown = false
      await settle()
      expect(child().style.transform).toBe(offset)
    }
  )

  it('comes from below by default', async () => {
    const { props } = await mountTransition(Slide, { isShown: true, shouldAppear: false })
    props.isShown = false
    await settle()
    expect(child().style.transform).toBe(offsets.down)
  })

  it('starts outside the window, moves to its place, and keeps its own transition', async () => {
    const seen: string[] = []
    await mountTransition(Slide, {
      isShown: true,
      direction: 'up',
      onEnter: (node: HTMLElement) => seen.push(node.style.transform),
      onEntering: (node: HTMLElement) => seen.push(node.style.transform),
    })
    expect(seen).toEqual([offsets.up, 'none'])
    await tick(standard)
    expect(child().style.transform).toBe('none')
    expect(child().style.transition).toContain('transform')
  })

  it('measures the node in its place, not where a move left it', async () => {
    const { props } = await mountTransition(Slide, { direction: 'up', isShown: true })
    await tick(standard)
    props.isShown = false
    await settle()
    // Back in while it was still going out: measured again, not stacked on the move.
    props.isShown = true
    await settle()
    expect(child().style.transform).toBe('none')
    await tick(standard)
    props.isShown = false
    await settle()
    expect(child().style.transform).toBe(offsets.up)
  })

  // A component of the library takes the style as a class, never as an attribute: what the slide
  // wrote on the node to start from must not stay there, or the child stays out of its place.
  it('moves a child that is a component of the library to its place, and out again', async () => {
    const { props } = await mountTransition(Slide, { isShown: true, direction: 'up' }, () =>
      h(View, { 'data-testid': 'child' }, () => 'Hello')
    )
    await tick(standard)
    expect(child().style.transform).toBe('none')
    props.isShown = false
    await settle()
    expect(child().style.transform).toBe('')
  })

  it('mirrors left and right in a right-to-left page', async () => {
    const props = reactive({ direction: 'left' as const, isShown: true, shouldAppear: false })
    mountThemed(() => h('div', { dir: 'rtl' }, [h(Slide, props, { default: plainChild })]))
    await tick(0)
    props.isShown = false
    await settle()
    expect(child().style.transform).toBe(offsets.right)
  })
})
