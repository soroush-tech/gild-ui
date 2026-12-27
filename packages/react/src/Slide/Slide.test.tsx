import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { act, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { describeTransition } from '../utils/test/describeTransition'
import { View } from '@gild-ui/react-core/View'
import { Slide, type SlideProps } from './Slide'
import { slideBox, slideOffsets } from '@gild-ui/shared/testing/slide'
import { getStyleRules } from '../utils/test/getStyleRules'

describeTransition('Slide', Slide, {
  out: {},
  shown: { transform: 'none' },
  properties: ['transform'],
})

const offsets = slideOffsets()

const child = () => screen.getByTestId('child')
// The move as the child is drawn: its distance is read from a CSS variable.
const drawn = () => getComputedStyle(child()).transform
const view = (props: Partial<SlideProps> = {}) => (
  <Slide {...props}>
    <div data-testid="child">Hello</div>
  </Slide>
)
const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms))
// A move starts a tick after the render that asks for it: each render here lets it begin.
const mount = (ui: ReactElement) => {
  const view = renderWithTheme(ui)
  tick(0)
  return {
    ...view,
    rerender: (next: ReactElement) => {
      view.rerender(next)
      tick(0)
    },
  }
}

describe('Slide', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(slideBox)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it.each(Object.entries(offsets))('leaves the window by its %s edge', (direction, offset) => {
    const { rerender } = mount(
      view({ direction: direction as SlideProps['direction'], isShown: true, shouldAppear: false })
    )
    rerender(view({ direction: direction as SlideProps['direction'], isShown: false }))
    expect(drawn()).toBe(offset)
  })

  it('comes from below by default', () => {
    const { rerender } = mount(view({ isShown: true, shouldAppear: false }))
    rerender(view({ isShown: false }))
    expect(drawn()).toBe(offsets.down)
  })

  it('starts outside the window, moves to its place, and keeps its own transition', () => {
    const seen: string[] = []
    mount(
      view({
        isShown: true,
        direction: 'up',
        onEnter: (node) => seen.push(node.style.transform),
        onEntering: (node) => seen.push(node.style.transform),
      })
    )
    expect(seen).toEqual([offsets.up, 'none'])
    tick(darkTheme.transitions.duration.standard)
    expect(child().style.transform).toBe('none')
    expect(child().style.transition).toContain('transform')
  })

  it('measures the node in its place, not where a move left it', () => {
    const { rerender } = mount(view({ direction: 'up', isShown: true }))
    tick(darkTheme.transitions.duration.standard)
    rerender(view({ direction: 'up', isShown: false }))
    // Back in while it was still going out: measured again, not stacked on the move.
    rerender(view({ direction: 'up', isShown: true }))
    expect(child().style.transform).toBe('none')
    tick(darkTheme.transitions.duration.standard)
    rerender(view({ direction: 'up', isShown: false }))
    expect(drawn()).toBe(offsets.up)
  })

  // A component of the library takes the style as a class, never as an attribute: what the slide
  // wrote on the node to start from must not stay there, or the child stays out of its place.
  it('moves a child that is a component of the library to its place, and out again', () => {
    const { rerender } = mount(
      <Slide isShown direction="up">
        <View data-testid="child">Hello</View>
      </Slide>
    )
    tick(darkTheme.transitions.duration.standard)
    expect(child().style.transform).toBe('none')
    rerender(
      <Slide isShown={false} direction="up">
        <View data-testid="child">Hello</View>
      </Slide>
    )
    expect(child().style.transform).toBe('')
  })

  it('leaves from wherever a child of the library sits through a CSS variable, writing no rule for it', () => {
    // What the engine has written: its rules, and the style elements that hold them.
    const written = () => ({
      rules: getStyleRules().length,
      elements: document.querySelectorAll('style').length,
    })
    const at = (isShown: boolean) => (
      <Slide isShown={isShown} direction="right">
        <View data-testid="child">Hello</View>
      </Slide>
    )
    const { rerender } = mount(at(true))
    tick(darkTheme.transitions.duration.standard)
    rerender(at(false))
    tick(darkTheme.transitions.duration.standard)
    const before = written()
    const className = child().className
    for (let step = 1; step <= 20; step += 1) {
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
        ...slideBox,
        left: slideBox.left + step * 10,
      })
      rerender(at(true))
      tick(darkTheme.transitions.duration.standard)
      rerender(at(false))
      tick(darkTheme.transitions.duration.standard)
      expect(child().className).toBe(className)
    }
    expect(written()).toEqual(before)
    expect(drawn()).toBe(`translateX(${window.innerWidth - slideBox.left - 200}px)`)
  })

  it('mirrors left and right in a right-to-left page', () => {
    const { rerender } = mount(
      <div dir="rtl">{view({ direction: 'left', isShown: true, shouldAppear: false })}</div>
    )
    rerender(<div dir="rtl">{view({ direction: 'left', isShown: false })}</div>)
    expect(drawn()).toBe(offsets.right)
  })
})
