import { act, render } from '@testing-library/react'
import { AccessibilityInfo } from 'react-native'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { configureWithMotion, mountTransition, tick } from '../transition/describeTransition'
import { call, hostProps, hostsOf, painted } from '../../vitest.react-native'
import type { CollapseProps } from '../../../react/src/Collapse/Collapse.types'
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
      expect(root()).toMatchObject({ height: 0, overflow: 'hidden', pointerEvents: 'none' })
      expect(hostProps('collapse')['aria-hidden']).toBe(true)
      expect(container.textContent).toBe('Content')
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

  it('tells each callback the native view of its root', () => {
    const names = ['onEnter', 'onEntering', 'onEntered', 'onExit', 'onExiting', 'onExited']
    const node = {}
    const calls: [string, unknown][] = []
    const callbacks = Object.fromEntries(
      names.map((name) => [name, (target: unknown) => calls.push([name, target])])
    )
    const { rerender } = mountTransition(ui(callbacks))
    // The stand-in views hold no ref: the test gives the root its native node.
    ;(hostProps('collapse').ref as { current: unknown }).current = node
    rerender(ui({ ...callbacks, isShown: true }))
    tick(standard)
    rerender(ui({ ...callbacks, isShown: false }))
    tick(standard)
    expect(calls).toEqual(names.map((name) => [name, node]))
  })

  it('leaves the tree until opened and once closed, when asked', () => {
    const props = { shouldMountOnEnter: true, shouldUnmountOnExit: true }
    const { container, rerender } = mountTransition(ui(props))
    expect(container.textContent).toBe('')
    rerender(ui({ ...props, isShown: true }))
    expect(container.textContent).toBe('Content')
    rerender(ui({ ...props, isShown: false }))
    tick(standard)
    expect(container.textContent).toBe('')
  })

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

    it('moves its size over the time and easing of the theme, or the ones it is given', () => {
      const { rerender } = mountTransition(ui())
      expect(root().transition).toBe(
        `height ${standard}ms ${darkTheme.transitions.easing.standard}`
      )
      rerender(ui({ orientation: 'horizontal', timeout: 90, easing: 'exit' }))
      expect(root().transition).toBe(`width 90ms ${darkTheme.transitions.easing.exit}`)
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
      // Its time is nothing: it is open at once.
      tick(1)
      expect(onEntered).toHaveBeenCalledOnce()
    })
  })
})
