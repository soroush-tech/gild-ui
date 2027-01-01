import { act, render, type RenderResult } from '@testing-library/react'
import { createRef, type ComponentType, type ReactElement } from 'react'
import { resetForTests } from '@umber-style/react-hybrid/testing'
import { darkTheme } from '@gild-ui/core/theme'
import type { Theme } from '@gild-ui/shared/theme/themes'
import type { TransitionProps } from '../src/hooks/useTransition'
import { StyleSheet } from '../src'
import { configure } from '../src/engine'
import { ThemeProvider } from '../src/ThemeProvider'
import { View } from '../src/View'
import { animated } from './animated'
import { platform } from './platform'

// The cases every transition around one child shares, run on both platforms: what it moves is the child
// itself on the web and a view around it on a phone (`platform.mover`).

type Style = Record<string, unknown>

const { standard } = darkTheme.transitions.duration

/** A time as each platform reports it drawn: in seconds on the web, which computes it so, as written on a phone. */
export const drawnTime = (ms: number) =>
  platform.select({ web: `${ms / 1000}s`, native: `${ms}ms` })

/** Configures the engine as an app does, with the motion driver of a phone, which runs the moves there. */
export const configureWithMotion = () => {
  resetForTests()
  configure({ serverTheme: darkTheme, animated })
}

/**
 * A value of each property a transition moves, as drawn: one for a transition of one property, the same
 * one for each of several (`0.25s, 0.25s`).
 */
const eachMoved = (value: string) => {
  const one = value.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)
  return expect.stringMatching(new RegExp(`^${one}(?:, ${one})*$`, 'i'))
}

/** Lets `ms` of the fake timers pass. */
export const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms))

/** Renders `ui` under a provider of `theme` (the dark one); a move it asks for has begun when it returns, and so with each `rerender`. */
export function mountTransition(
  ui: ReactElement,
  theme: Theme = darkTheme
): Omit<RenderResult, 'rerender'> & { rerender: (next: ReactElement) => void } {
  const themed = (element: ReactElement) => <ThemeProvider theme={theme}>{element}</ThemeProvider>
  const result = render(themed(ui))
  tick(0)
  return {
    ...result,
    rerender: (next: ReactElement) => {
      result.rerender(themed(next))
      tick(0)
    },
  }
}

const { own } = StyleSheet.create({ own: { margin: 3 } })

/**
 * The cases of a transition, for the `describe` of its test: what it draws while `out` and while
 * `shown`, as each platform draws it.
 */
export function transitionCases(
  Transition: ComponentType<TransitionProps>,
  { out, shown }: Readonly<{ out: Style; shown: Style }>
) {
  const ui = (props: Partial<TransitionProps> = {}) => (
    <Transition {...props}>
      <View data-testid="child">Hello</View>
    </Transition>
  )
  const moved = () => platform.mover('child')

  beforeEach(() => {
    vi.useFakeTimers()
    configureWithMotion()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('is out, and hidden from touch, focus and the screen reader, until it is shown', () => {
    mountTransition(ui())
    expect(moved().painted).toMatchObject({
      ...out,
      pointerEvents: 'none',
      ...platform.select({ web: { visibility: 'hidden' }, native: {} }),
    })
    expect(moved().props['aria-hidden']).toBe(platform.select({ web: undefined, native: true }))
  })

  it('is in at once when shown and it need not appear', () => {
    mountTransition(ui({ isShown: true, shouldAppear: false }))
    expect(moved().painted).toMatchObject(shown)
    expect(moved().painted.pointerEvents).toBe(platform.select({ web: 'auto', native: undefined }))
    expect(moved().props['aria-hidden']).toBeUndefined()
  })

  it('moves in, and out, as `isShown` changes', () => {
    const { rerender } = mountTransition(ui())
    rerender(ui({ isShown: true }))
    expect(moved().painted).toMatchObject(shown)
    tick(standard)
    rerender(ui({ isShown: false }))
    expect(moved().painted).toMatchObject(out)
    expect(moved().painted.pointerEvents).not.toBe('none')
    tick(standard)
    expect(moved().painted.pointerEvents).toBe('none')
  })

  it('is drawn as one picture on a phone while it moves, so a shadow inside it fades along', () => {
    const composited = () => moved().props.needsOffscreenAlphaCompositing
    const { rerender } = mountTransition(ui())
    const whileMoving = platform.select({ web: undefined, native: true })
    const still = platform.select({ web: undefined, native: false })
    expect(composited()).toBe(still)
    rerender(ui({ isShown: true }))
    expect(composited()).toBe(whileMoving)
    tick(standard)
    expect(composited()).toBe(still)
    rerender(ui({ isShown: false }))
    expect(composited()).toBe(whileMoving)
    tick(standard)
    expect(composited()).toBe(still)
  })

  it('moves over the standard time and easing of the theme, or the ones it is given', () => {
    const { rerender } = mountTransition(ui({ isShown: true }))
    expect(moved().painted).toMatchObject({
      transitionDuration: eachMoved(drawnTime(standard)),
      transitionTimingFunction: eachMoved(darkTheme.transitions.easing.standard),
    })
    rerender(ui({ isShown: true, timeout: 90, easing: 'enter' }))
    expect(moved().painted).toMatchObject({
      transitionDuration: eachMoved(drawnTime(90)),
      transitionTimingFunction: eachMoved(darkTheme.transitions.easing.enter),
    })
  })

  it('draws its child with the styles it was given, and gives the child its ref on the web', () => {
    const ref = createRef<HTMLDivElement>()
    mountTransition(
      <Transition isShown>
        <View data-testid="child" ref={ref} style={own}>
          Hello
        </View>
      </Transition>
    )
    expect(platform.textOf('child')).toBe('Hello')
    expect(platform.painted('child')).toMatchObject({ margin: 3 })
    expect(ref.current === moved().node).toBe(platform.select({ web: true, native: false }))
  })

  it('moves an element of the page by its class, after its own, on the web', () => {
    mountTransition(
      <Transition>
        {platform.select({
          web: <div data-testid="child" className="own" />,
          native: <View data-testid="child" />,
        })}
      </Transition>
    )
    expect(String(moved().props.class).startsWith('own ')).toBe(
      platform.select({ web: true, native: false })
    )
    expect(moved().painted.pointerEvents).toBe('none')
  })

  it('leaves the tree until shown, and once out', () => {
    const props = { shouldMountOnEnter: true, shouldUnmountOnExit: true }
    const { container, rerender } = mountTransition(ui(props))
    expect(container.textContent).toBe('')
    rerender(ui({ ...props, isShown: true }))
    expect(container.textContent).toBe('Hello')
    rerender(ui({ ...props, isShown: false }))
    tick(standard)
    expect(container.textContent).toBe('')
  })

  it('tells each callback, in its order, the node it moves', () => {
    const calls: [string, unknown][] = []
    const names = ['onEnter', 'onEntering', 'onEntered', 'onExit', 'onExiting', 'onExited']
    const callbacks = Object.fromEntries(
      names.map((name) => [name, (node: unknown) => calls.push([name, node])])
    )
    const { rerender } = mountTransition(ui(callbacks))
    const { node } = moved()
    rerender(ui({ ...callbacks, isShown: true }))
    tick(standard)
    rerender(ui({ ...callbacks, isShown: false }))
    tick(standard)
    expect(calls).toEqual(names.map((name) => [name, node]))
  })

  it('tells no callback when what it moves holds no node', () => {
    const callbacks = {
      onEnter: vi.fn(),
      onEntering: vi.fn(),
      onEntered: vi.fn(),
      onExit: vi.fn(),
      onExiting: vi.fn(),
      onExited: vi.fn(),
    }
    // A component that takes no ref: the web's child holds none, and a phone's stand-in view holds none.
    const Plain = () => <View data-testid="child" />
    const plain = (isShown: boolean) => (
      <Transition {...callbacks} isShown={isShown}>
        <Plain />
      </Transition>
    )
    const { rerender } = mountTransition(plain(false))
    rerender(plain(true))
    tick(standard)
    rerender(plain(false))
    tick(standard)
    for (const callback of Object.values(callbacks)) expect(callback).not.toHaveBeenCalled()
  })

  it('changes at once, with no move, for a user who asked for less motion', () => {
    const onEntered = vi.fn()
    const { rerender } = mountTransition(ui({ onEntered }))
    // A phone's stand-in view is given its node, which the callbacks need.
    moved()
    platform.reduceMotion(true)
    try {
      rerender(ui({ onEntered, isShown: true }))
      expect(moved().painted).toMatchObject({
        ...shown,
        transitionDuration: eachMoved(drawnTime(0)),
      })
      // Its time is nothing: it is in at once (a timer set inside another runs a millisecond later).
      tick(1)
      expect(onEntered).toHaveBeenCalledOnce()
    } finally {
      platform.reduceMotion(false)
    }
  })
}
