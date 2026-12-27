import { act, render as mount, type RenderResult } from '@testing-library/react'
import { AccessibilityInfo } from 'react-native'
import { configure as configureNative, type AnimatedDriver } from '@umber-style/react-native'
import { resetForTests } from '@umber-style/react-native/testing'
import { darkTheme } from '@gild-ui/core/theme'
import type { ComponentType, ReactElement } from 'react'
import type { TransitionProps } from '@gild-ui/react-core/utils/useTransition'
import { ThemeProvider } from '../ThemeProvider'
import { hostsOf, painted } from '#root/vitest.react-native'

type Style = Record<string, unknown>

/** A motion driver for the tests: it keeps the motion keys as they are, and a reduced style has none. */
export const testDriver: AnimatedDriver = {
  bind: () => ({
    translate: () => {},
    reduce: (style) =>
      Object.fromEntries(Object.entries(style).filter(([key]) => !key.startsWith('transition'))),
    wrap: (component) => component,
    isAnimated: vi.fn().mockReturnValue(false),
    // No shared value in these tests.
    useValue: vi.fn(),
    isValue: vi.fn().mockReturnValue(false),
  }),
  // The layout transition of a change of layout: its timing, a new object each time, as the library's.
  layoutTransition: vi.fn((timing) => ({ ...timing })),
}

/** Configures the binding as `configure` does, with the motion driver of the tests on. */
export const configureWithMotion = () => {
  resetForTests()
  configureNative({ theme: darkTheme, animated: testDriver })
}

/** Lets `ms` of the fake timers pass. */
export const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms))

/** The `View` of the transition: the first host view rendered last. */
export const view = () => hostsOf('View').at(-1)!

/** Renders `ui` under a provider; a move it asks for has begun when it returns. */
export function mountTransition(
  ui: ReactElement
): Omit<RenderResult, 'rerender'> & { rerender: (next: ReactElement) => void } {
  const result = mount(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)
  tick(0)
  return {
    ...result,
    rerender: (next: ReactElement) => {
      result.rerender(<ThemeProvider theme={darkTheme}>{next}</ThemeProvider>)
      tick(0)
    },
  }
}

type Ui = (props: Partial<TransitionProps>) => ReactElement

/** With `shouldMountOnEnter` and `shouldUnmountOnExit`, what `ui` draws (`text`) is in the tree only while shown. */
export function expectInTreeWhileShown(ui: Ui, text: string) {
  const props = { shouldMountOnEnter: true, shouldUnmountOnExit: true }
  const { container, rerender } = mountTransition(ui(props))
  expect(container.textContent).toBe('')
  rerender(ui({ ...props, isShown: true }))
  expect(container.textContent).toBe(text)
  rerender(ui({ ...props, isShown: false }))
  tick(darkTheme.transitions.duration.standard)
  expect(container.textContent).toBe('')
}

/** Each callback of what `ui` draws is told, in its order, the native view of the host `moved` reads. */
export function expectCallbacksTold(ui: Ui, moved: () => Record<string, unknown>) {
  const standard = darkTheme.transitions.duration.standard
  const node = {}
  const calls: [string, unknown][] = []
  const names = ['onEnter', 'onEntering', 'onEntered', 'onExit', 'onExiting', 'onExited']
  const callbacks = Object.fromEntries(
    names.map((callback) => [callback, (target: unknown) => calls.push([callback, target])])
  )
  const { rerender } = mountTransition(ui(callbacks))
  // The stand-in views hold no ref: the test gives the view its native node.
  ;(moved().ref as { current: unknown }).current = node
  rerender(ui({ ...callbacks, isShown: true }))
  tick(standard)
  rerender(ui({ ...callbacks, isShown: false }))
  tick(standard)
  expect(calls).toEqual(names.map((callback) => [callback, node]))
}

/**
 * The cases every transition of a phone shares, for the `describe` of its test: what each draws is
 * `out` and `shown`.
 */
export function transitionCases(
  Transition: ComponentType<TransitionProps>,
  { out, shown }: Readonly<{ out: Style; shown: Style }>
) {
  const standard = darkTheme.transitions.duration.standard
  const ui = (props: Partial<TransitionProps> = {}) => (
    <Transition {...props}>
      <span>Hello</span>
    </Transition>
  )

  beforeEach(() => {
    vi.useFakeTimers()
    // Without the motion driver the binding says once that the moves are dropped.
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('is out, and hidden from touch and the screen reader, until it is shown', () => {
    mountTransition(ui())
    expect(painted(view())).toMatchObject({ ...out, pointerEvents: 'none' })
    expect(view()['aria-hidden']).toBe(true)
  })

  it('is in at once when shown and it need not appear', () => {
    mountTransition(ui({ isShown: true, shouldAppear: false }))
    expect(painted(view())).toMatchObject(shown)
    expect(painted(view()).pointerEvents).toBeUndefined()
    expect(view()['aria-hidden']).toBeUndefined()
  })

  it('moves in, and out, as isShown changes', () => {
    const { rerender } = mountTransition(ui())
    rerender(ui({ isShown: true }))
    expect(painted(view())).toMatchObject(shown)
    tick(standard)
    rerender(ui({ isShown: false }))
    expect(painted(view())).toMatchObject(out)
    expect(view()['aria-hidden']).toBeUndefined()
    tick(standard)
    expect(view()['aria-hidden']).toBe(true)
  })

  it('is drawn as one picture while it moves, so a shadow inside it fades along', () => {
    const { rerender } = mountTransition(ui())
    expect(view().needsOffscreenAlphaCompositing).toBe(false)
    rerender(ui({ isShown: true }))
    expect(view().needsOffscreenAlphaCompositing).toBe(true)
    tick(standard)
    expect(view().needsOffscreenAlphaCompositing).toBe(false)
    rerender(ui({ isShown: false }))
    expect(view().needsOffscreenAlphaCompositing).toBe(true)
    tick(standard)
    expect(view().needsOffscreenAlphaCompositing).toBe(false)
  })

  it('draws its child as it is, in its view', () => {
    const { container } = mountTransition(ui({ isShown: true }))
    expect(container.querySelector('[data-host="View"]')?.textContent).toBe('Hello')
  })

  it('gives its view the `data-*` attributes it is given, as a `dataSet`', () => {
    mountTransition(
      <Transition isShown data-source-line="12">
        <span>Hello</span>
      </Transition>
    )
    expect(view().dataSet).toEqual({ sourceLine: '12' })
    expect(view()).not.toHaveProperty('data-source-line')
  })

  it('leaves the tree until shown, and once out', () => expectInTreeWhileShown(ui, 'Hello'))

  it('tells its callbacks the native view it moves', () => expectCallbacksTold(ui, view))

  describe('with the motion driver', () => {
    beforeEach(configureWithMotion)
    afterEach(() => {
      vi.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(false)
    })

    it('moves over the standard time and easing of the theme, or the ones it is given', () => {
      const { rerender } = mountTransition(ui({ isShown: true }))
      expect(String(painted(view()).transition)).toContain(
        `${standard}ms ${darkTheme.transitions.easing.standard}`
      )
      rerender(ui({ isShown: true, timeout: 90, easing: 'enter' }))
      expect(String(painted(view()).transition)).toContain(
        `90ms ${darkTheme.transitions.easing.enter}`
      )
    })

    it('changes at once, with no move, for a user who asked for less motion', async () => {
      vi.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(true)
      const onEntered = vi.fn()
      const { rerender } = mountTransition(ui({ onEntered }))
      await act(async () => {})
      ;(view().ref as { current: unknown }).current = {}
      rerender(ui({ onEntered, isShown: true }))
      expect(painted(view())).toMatchObject(shown)
      expect(painted(view()).transition).toBeUndefined()
      expect(painted(view()).transitionProperty).toBeUndefined()
      // Its time is nothing: it is in at once.
      tick(1)
      expect(onEntered).toHaveBeenCalledOnce()
    })
  })
}
