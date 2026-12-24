import { screen } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import type { CollapseProps } from '@gild-ui/react-core/Collapse/Collapse.types'
import { platform } from '#root/test/platform'
import { configureWithMotion, drawnTime, mountTransition, tick } from '#root/test/transition'
import { written } from '#root/test/written'
import { StyleSheet } from '..'
import { Collapse } from '.'

const { standard } = darkTheme.transitions.duration
const { half } = StyleSheet.create({ half: { opacity: 0.5 } })
const wrapper = { 'data-testid': 'wrapper' }

const ui = (props: Partial<CollapseProps> = {}) => (
  <Collapse data-testid="collapse" slotProps={{ wrapper }} {...props}>
    Content
  </Collapse>
)
const root = () => platform.painted('collapse')

/** What the web's engine has written; a phone writes no rule. */
const writtenOnWeb = () =>
  platform.select({ web: written, native: () => ({ rules: 0, elements: 0 }) })()

/** The classes of the element of a test id on the web; a phone has none. */
const classesOf = (testId: string) =>
  platform.select({ web: () => screen.getByTestId(testId).className, native: () => '' })()
/** The root the callbacks are told of: the element on the web; a phone's stand-in view is given a node. */
const rootNode = () =>
  platform.select<() => unknown>({
    web: () => screen.getByTestId('collapse'),
    native: () => {
      const ref = platform.hostProps('collapse').ref as { current: unknown }
      ref.current ??= { view: 'collapse' }
      return ref.current
    },
  })()

beforeEach(() => {
  vi.useFakeTimers()
  configureWithMotion()
})
afterEach(() => {
  vi.useRealTimers()
})

describe('Collapse', () => {
  // First: the engine warns of a late move once.
  it('is animated from its first render on a phone, with no warning of a late move', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    mountTransition(ui())
    expect(warn.mock.calls.flat().join('\n')).not.toContain(
      'no object style of the component names one'
    )
    warn.mockRestore()
    // The transition of its object style moves nothing: the size's own replaces it - on the web, the
    // grid track's.
    expect(root().transitionProperty).toBe(
      platform.select({ web: 'grid-template-rows', native: 'height' })
    )
  })

  it('is closed at nothing, and hidden, with its content in the tree', () => {
    mountTransition(ui())
    expect(root()).toMatchObject({
      overflow: 'hidden',
      flexDirection: 'column',
      pointerEvents: 'none',
      // The web's root is a grid of one track, of nothing closed.
      ...platform.select<Record<string, unknown>>({
        web: { display: 'grid', gridTemplateRows: '0fr' },
        native: { height: 0 },
      }),
    })
    expect(platform.hostProps('collapse')['aria-hidden']).toBe(
      platform.select<unknown>({ web: 'true', native: true })
    )
    // On the web the content is inert: out of the focus order. A phone's root is hidden from touch.
    expect(platform.hostProps('wrapper').inert).toBe(
      platform.select({ web: '', native: undefined })
    )
    expect(platform.textOf('collapse')).toBe('Content')
  })

  it('keeps the collapsed size it is given, and is not hidden then', () => {
    mountTransition(ui({ collapsedSize: 40 }))
    // On the web the collapsed size is the least size of the wrapper, which the closed track keeps.
    expect(
      platform.select({
        web: () => platform.painted('wrapper').minHeight,
        native: () => root().height,
      })()
    ).toBe(40)
    expect(root().pointerEvents).not.toBe('none')
    expect(platform.hostProps('collapse')['aria-hidden']).toBeUndefined()
    expect(platform.hostProps('wrapper').inert).toBeUndefined()
  })

  it('takes a percentage on both platforms, and another unit as its number on a phone', () => {
    // The collapsed size: the root's on a phone, the least size of the wrapper on the web.
    const collapsed = (size: 'height' | 'width') =>
      platform.select({
        web: () => platform.painted('wrapper')[size === 'height' ? 'minHeight' : 'minWidth'],
        native: () => root()[size],
      })()
    const { rerender } = mountTransition(ui({ collapsedSize: '50%' }))
    expect(collapsed('height')).toBe('50%')
    rerender(ui({ collapsedSize: '2rem' }))
    // jsdom computes a rem as 16 pixels.
    expect(collapsed('height')).toBe(platform.select<unknown>({ web: 32, native: 2 }))
    rerender(ui({ collapsedSize: 'auto' }))
    expect(collapsed('height')).toBe(platform.select<unknown>({ web: 'auto', native: 0 }))
    rerender(ui({ collapsedSize: '2rem', orientation: 'horizontal' }))
    expect(collapsed('width')).toBe(platform.select({ web: 32, native: 2 }))
  })

  it('opens to the size of its content as it is laid out, follows it, and closes again', () => {
    // A phone draws the size it was laid out at; the web's track is the content's, as the browser lays
    // it out.
    const { rerender } = mountTransition(ui())
    platform.layout('wrapper', { width: 300, height: 120 })
    rerender(ui({ isShown: true }))
    expect(root()).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { gridTemplateRows: '1fr', transitionProperty: 'grid-template-rows' },
        native: { height: 120, transitionProperty: 'height' },
      })
    )
    expect(root().pointerEvents).not.toBe('none')
    expect(platform.hostProps('wrapper').inert).toBeUndefined()
    tick(standard)
    platform.layout('wrapper', { width: 300, height: 200 })
    expect(root()).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { gridTemplateRows: '1fr' },
        native: { height: 200 },
      })
    )
    rerender(ui({ isShown: false }))
    expect(root()).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { gridTemplateRows: '0fr' },
        native: { height: 0 },
      })
    )
    tick(standard)
    expect(root().pointerEvents).toBe('none')
    expect(platform.hostProps('wrapper').inert).toBe(
      platform.select({ web: '', native: undefined })
    )
  })

  it('follows its content writing no rule as it changes size: by its track on the web', () => {
    mountTransition(ui({ isShown: true, shouldAppear: false }))
    platform.layout('wrapper', { width: 300, height: 120 })
    const before = writtenOnWeb()
    const classes = classesOf('collapse')
    for (let step = 1; step <= 20; step += 1)
      platform.layout('wrapper', { width: 300, height: 120 + step * 7 })
    expect(writtenOnWeb()).toEqual(before)
    expect(classesOf('collapse')).toBe(classes)
    expect(root()).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { gridTemplateRows: '1fr' },
        native: { height: 260 },
      })
    )
  })

  it('opens by its width, in a row, horizontal', () => {
    mountTransition(
      <Collapse
        data-testid="collapse"
        orientation="horizontal"
        isShown
        shouldAppear={false}
        slotProps={{ wrapper, inner: { 'data-testid': 'inner' } }}
      >
        Content
      </Collapse>
    )
    platform.layout('wrapper', { width: 300, height: 120 })
    expect(root()).toMatchObject({
      flexDirection: 'row',
      // The web's root is as wide as its column, the content's; its inner box as wide as the content.
      ...platform.select<Record<string, unknown>>({
        web: {
          width: 'max-content',
          gridTemplateColumns: '1fr',
          transitionProperty: 'grid-template-columns',
        },
        native: { width: 300, transitionProperty: 'width' },
      }),
    })
    expect(platform.painted('wrapper')).toMatchObject({ height: '100%', flexShrink: 0 })
    expect(platform.painted('inner')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { width: 'max-content', flexShrink: 0 },
        native: {},
      })
    )
  })

  it('moves over the time and easing of the theme, or the ones it is given', () => {
    const { rerender } = mountTransition(ui({ isShown: true }))
    expect(root()).toMatchObject({
      transitionDuration: drawnTime(standard),
      transitionTimingFunction: darkTheme.transitions.easing.standard,
    })
    rerender(ui({ isShown: true, timeout: { enter: 90, exit: 60 }, easing: 'enter' }))
    expect(root()).toMatchObject({
      transitionDuration: drawnTime(90),
      transitionTimingFunction: darkTheme.transitions.easing.enter,
    })
  })

  it('opens at once for a user who asked for less motion', () => {
    const onEntered = vi.fn()
    const { rerender } = mountTransition(ui({ onEntered }))
    rootNode()
    platform.reduceMotion(true)
    try {
      rerender(ui({ onEntered, isShown: true }))
      expect(root().transitionDuration).toBe(drawnTime(0))
      tick(1)
      expect(onEntered).toHaveBeenCalledOnce()
    } finally {
      platform.reduceMotion(false)
    }
  })

  it('tells each callback, in its order, its root', () => {
    const calls: [string, unknown][] = []
    const names = ['onEnter', 'onEntering', 'onEntered', 'onExit', 'onExiting', 'onExited']
    const callbacks = Object.fromEntries(
      names.map((name) => [name, (node: unknown) => calls.push([name, node])])
    )
    const { rerender } = mountTransition(ui(callbacks))
    const node = rootNode()
    rerender(ui({ ...callbacks, isShown: true }))
    tick(standard)
    rerender(ui({ ...callbacks, isShown: false }))
    tick(standard)
    expect(calls).toEqual(names.map((name) => [name, node]))
  })

  it('leaves the tree until opened, and once closed', () => {
    const props = { shouldMountOnEnter: true, shouldUnmountOnExit: true }
    const { container, rerender } = mountTransition(ui(props))
    expect(container.textContent).toBe('')
    rerender(ui({ ...props, isShown: true }))
    expect(container.textContent).toBe('Content')
    rerender(ui({ ...props, isShown: false }))
    tick(standard)
    expect(container.textContent).toBe('')
  })

  it("takes the theme's defaults, which its own props win over", () => {
    const themes = defineThemes(
      { dark: darkTheme },
      {
        Collapse: {
          defaultProps: { collapsedSize: 24, orientation: 'horizontal' as const, timeout: 90 },
          styleOverrides: { root: { opacity: 0.8 }, wrapper: { padding: 4 }, inner: { margin: 2 } },
        },
      }
    )
    const inner = { 'data-testid': 'inner' }
    const themed = (props: Partial<CollapseProps>) => (
      <Collapse data-testid="collapse" slotProps={{ wrapper, inner }} {...props}>
        Content
      </Collapse>
    )
    const { unmount } = mountTransition(themed({}), themes.dark)
    expect(root()).toMatchObject({ opacity: 0.8, transitionDuration: drawnTime(90) })
    expect(
      platform.select({
        web: () => platform.painted('wrapper').minWidth,
        native: () => root().width,
      })()
    ).toBe(24)
    expect(platform.painted('wrapper')).toMatchObject({ padding: 4 })
    expect(platform.painted('inner')).toMatchObject({ margin: 2 })
    unmount()
    mountTransition(themed({ collapsedSize: 8, orientation: 'vertical', timeout: 30 }), themes.dark)
    expect(root()).toMatchObject({ transitionDuration: drawnTime(30) })
    expect(
      platform.select({
        web: () => platform.painted('wrapper').minHeight,
        native: () => root().height,
      })()
    ).toBe(8)
  })

  it('takes `style` over `slotProps.root`, and the attributes of each slot', () => {
    const { dim } = StyleSheet.create({ dim: { opacity: 0.2 } })
    mountTransition(
      <Collapse
        data-testid="collapse"
        style={half}
        slotProps={{ root: { style: dim, 'aria-label': 'More' }, wrapper }}
      >
        Content
      </Collapse>
    )
    expect(root()).toMatchObject({ opacity: 0.5 })
    expect(platform.hostProps('collapse')['aria-label']).toBe('More')
  })
})
