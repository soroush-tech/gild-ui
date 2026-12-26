import { act, render } from '@testing-library/react'
import { AccessibilityInfo, Platform } from 'react-native'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import {
  configureWithMotion,
  expectCallbacksTold,
  expectInTreeWhileShown,
  mountTransition,
  testDriver,
  tick,
} from '../transition/describeTransition'
import { call, hostProps, hostsOf, painted } from '#root/vitest.react-native'
import type { CollapseProps } from '@gild-ui/react-core/Collapse/Collapse.types'
import { Collapse } from '.'

const standard = darkTheme.transitions.duration.standard
const sheet = StyleSheet.create({ first: { opacity: 0.5 }, second: { opacity: 0.25 } })

const ui = (props: Partial<CollapseProps> = {}) => (
  <Collapse data-testid="collapse" {...props}>
    <span>Content</span>
  </Collapse>
)
const root = () => painted('collapse')
// The wrapper is the view that reports its layout.
const wrapper = () => hostsOf('View').findLast((props) => props.onLayout !== undefined)!
const layout = (width: number, height: number) =>
  act(() => call(wrapper(), 'onLayout', { nativeEvent: { layout: { x: 0, y: 0, width, height } } }))
/** The layout transition the root is given for the change of its frame. */
const transitionOf = () =>
  hostProps('collapse').layout as
    | { duration: number; easing: (t: number) => number; delay: number }
    | undefined

describe('Collapse', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  describe('closed', () => {
    it('is nothing tall, cut off and hidden, with its content in the tree', () => {
      const { container } = mountTransition(ui())
      expect(root()).toMatchObject({ height: 0, overflow: 'scroll', pointerEvents: 'none' })
      expect(hostProps('collapse')['aria-hidden']).toBe(true)
      expect(container.textContent).toBe('Content')
    })

    // jsdom runs no layout engine, so the bug - Yoga lays the wrapper of a root that does not scroll out
    // at most as tall as the root, 0, and the root never opens - shows on a phone only. What is checked is
    // its cause: on a phone the root cuts off by scrolling, which keeps the wrapper at its content's size.
    it('cuts off by scrolling on a phone, so the content it measures is not squeezed to its size', () => {
      mountTransition(ui())
      expect(root().overflow).toBe('scroll')
      expect(painted(wrapper()).position).toBeUndefined()
    })

    it('cuts off with hidden on the web, where scroll would draw scroll bars', () => {
      Platform.OS = 'web'
      try {
        mountTransition(ui())
        expect(root().overflow).toBe('hidden')
      } finally {
        Platform.OS = 'ios'
      }
    })

    it('keeps a collapsed size, and stays visible', () => {
      mountTransition(ui({ collapsedSize: 40 }))
      expect(root().height).toBe(40)
      expect(root().pointerEvents).toBeUndefined()
      expect(hostProps('collapse')['aria-hidden']).toBeUndefined()
    })

    it('narrows, not shortens, when horizontal, its content in a row', () => {
      mountTransition(ui({ orientation: 'horizontal', collapsedSize: 10 }))
      expect(root()).toMatchObject({ width: 10, flexDirection: 'row' })
      expect(root().height).toBeUndefined()
    })
  })

  describe('open', () => {
    it('is as big as its content, which it leaves to itself until it is laid out', () => {
      mountTransition(ui({ isShown: true, shouldAppear: false }))
      expect(root().height).toBeUndefined()
      layout(80, 120)
      expect(root().height).toBe(120)
    })

    it('opens to the height of its content, and closes to its collapsed size', () => {
      const { rerender } = mountTransition(ui({ collapsedSize: 30 }))
      layout(80, 120)
      expect(root().height).toBe(30)
      rerender(ui({ collapsedSize: 30, isShown: true }))
      expect(root().height).toBe(120)
      tick(standard)
      // Content that grows while open is followed.
      layout(80, 150)
      expect(root().height).toBe(150)
      rerender(ui({ collapsedSize: 30, isShown: false }))
      expect(root().height).toBe(30)
    })

    it('opens by its width, not its height, when horizontal', () => {
      const { rerender } = mountTransition(ui({ orientation: 'horizontal' }))
      layout(80, 120)
      rerender(ui({ orientation: 'horizontal', isShown: true }))
      expect(root().width).toBe(80)
      expect(root().height).toBeUndefined()
    })
  })

  it('tells each callback the native view of its root', () =>
    expectCallbacksTold(ui, () => hostProps('collapse')))

  it('leaves the tree until opened and once closed, when asked', () =>
    expectInTreeWhileShown(ui, 'Content'))

  it('takes its defaults from the theme, an own prop winning', () => {
    const theme = defineThemes(
      { dark: darkTheme },
      {
        Collapse: {
          defaultProps: {
            orientation: 'horizontal' as const,
            collapsedSize: 12,
            shouldAppear: false,
          },
        },
      }
    ).dark
    const view = (props: Partial<CollapseProps>) => (
      <ThemeProvider theme={theme}>{ui(props)}</ThemeProvider>
    )
    const { rerender } = render(view({}))
    expect(root()).toMatchObject({ width: 12 })
    rerender(view({ collapsedSize: 5, orientation: 'vertical' }))
    expect(root()).toMatchObject({ height: 5 })
  })

  it('puts the style of each slot on its view, style winning over slotProps.root', () => {
    mountTransition(
      ui({
        isShown: true,
        style: sheet.second,
        slotProps: {
          root: { style: sheet.first },
          wrapper: { style: sheet.first },
          inner: { style: sheet.second },
        },
      })
    )
    expect(root().opacity).toBe(0.25)
    expect(painted(wrapper()).opacity).toBe(0.5)
    expect(painted(hostsOf('View').at(-1)!).opacity).toBe(0.25)
  })

  describe('with the motion driver', () => {
    beforeEach(configureWithMotion)
    afterEach(() => {
      vi.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(false)
    })

    it('is wrapped in the animated view from its first render, with no warning of a late move', () => {
      mountTransition(ui())
      expect(console.warn).not.toHaveBeenCalledWith(
        expect.stringContaining('no object style of the component names one')
      )
    })

    it('changes its size at once, the platform animating the change of its frame', () => {
      const { rerender } = mountTransition(ui())
      layout(80, 120)
      rerender(ui({ isShown: true }))
      expect(root().height).toBe(120)
      expect(root().transition).toBeUndefined()
      expect(testDriver.layoutTransition).toHaveBeenLastCalledWith({
        duration: standard,
        easing: expect.any(Function),
        delay: 0,
      })
      expect(transitionOf()).toMatchObject({
        duration: standard,
        easing: expect.any(Function),
        delay: 0,
      })
    })

    it('follows the time and easing it is given after it mounts', () => {
      const { rerender } = mountTransition(ui({ isShown: true }))
      const standardEasing = transitionOf()?.easing(0.5)
      rerender(ui({ isShown: true, timeout: 90, easing: 'exit' }))
      expect(transitionOf()?.duration).toBe(90)
      expect(transitionOf()?.easing(0.5)).not.toBe(standardEasing)
    })

    it('changes at once, with no move, for a user who asked for less motion', async () => {
      vi.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(true)
      const onEntered = vi.fn()
      const { rerender } = mountTransition(ui({ onEntered }))
      await act(async () => {})
      ;(hostProps('collapse').ref as { current: unknown }).current = {}
      layout(80, 120)
      rerender(ui({ onEntered, isShown: true }))
      expect(root().height).toBe(120)
      expect(root().transition).toBeUndefined()
      expect(transitionOf()?.duration).toBe(0)
      // Its time is nothing: it is open at once.
      tick(1)
      expect(onEntered).toHaveBeenCalledOnce()
    })
  })

  // Last: the engine, reset for each test, keeps no driver of the tests above.
  it('changes its size at once with no motion driver, given no layout transition, and warns of none', () => {
    const { rerender } = mountTransition(ui())
    layout(80, 120)
    rerender(ui({ isShown: true }))
    expect(root().height).toBe(120)
    expect(root().transition).toBeUndefined()
    expect(transitionOf()).toBeUndefined()
    expect(vi.mocked(console.warn).mock.calls.flat().join('\n')).not.toContain(
      'useLayoutTransition'
    )
  })
})
