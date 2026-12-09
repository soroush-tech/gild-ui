import { h, nextTick, reactive, type Component, type VNode } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { mountThemed } from './css'

type Style = Record<string, string>

/** Lets `ms` of the fake timers pass, then lets Vue draw what they changed. */
export const tick = async (ms = 0) => {
  vi.advanceTimersByTime(ms)
  await nextTick()
}

/** After a change of the props: draws it, then lets the move it asks for begin (a tick after it). */
export const settle = async () => {
  await nextTick()
  await tick(0)
}

/** The element the tests give a transition: a `div` with a color of its own. */
export const plainChild = () =>
  h('div', { 'data-testid': 'child', style: { color: 'red' } }, 'Hello')

/** The child in the document, or null. */
export const findChild = () => document.querySelector<HTMLElement>('[data-testid="child"]')

/** The child in the document. */
export const child = () => findChild()!

/**
 * Mounts `component` around `content` with reactive `props`, which a test changes to re-render it;
 * the first move, when it asks for one, has begun when it resolves.
 */
export async function mountTransition(
  component: Component,
  initial: Record<string, unknown> = {},
  content: () => VNode | VNode[] = plainChild
) {
  const props = reactive({ ...initial })
  const wrapper = mountThemed(() => h(component, props, { default: content }))
  await tick(0)
  return { wrapper, props }
}

// A transition may draw nothing of its own while out - an empty style is not an assertion.
const expectStyle = (style: Style) => {
  for (const [key, value] of Object.entries(style)) {
    expect(child().style.getPropertyValue(key)).toBe(value)
  }
}

/** The cases every transition around one child shares, as `describeTransition` of `@gild-ui/react`. */
export function describeTransition(
  name: string,
  Transition: Component,
  { out, shown, properties }: Readonly<{ out: Style; shown: Style; properties: string[] }>
) {
  const standard = darkTheme.transitions.duration.standard

  describe(`${name} (a transition around one child)`, () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())

    it('is out, and hidden, until it is shown', async () => {
      await mountTransition(Transition)
      expectStyle({ ...out, visibility: 'hidden' })
    })

    it('is in at once when shown and it need not appear', async () => {
      await mountTransition(Transition, { isShown: true, shouldAppear: false })
      expectStyle(shown)
      expect(child().style.visibility).toBe('')
    })

    it('moves in, and out, as isShown changes', async () => {
      const { props } = await mountTransition(Transition)
      props.isShown = true
      await settle()
      expectStyle(shown)
      await tick(standard)
      expectStyle(shown)
      props.isShown = false
      await settle()
      expectStyle(out)
      expect(child().style.visibility).toBe('')
      await tick(standard)
      expectStyle({ ...out, visibility: 'hidden' })
    })

    it('moves over the standard time and easing of the theme', async () => {
      await mountTransition(Transition, { isShown: true })
      for (const property of properties) {
        expect(child().style.transition).toContain(
          `${property} ${standard}ms ${darkTheme.transitions.easing.standard}`
        )
      }
    })

    it('takes its time and easing from its props', async () => {
      await mountTransition(Transition, { isShown: true, timeout: 90, easing: 'enter' })
      expect(child().style.transition).toContain(`90ms ${darkTheme.transitions.easing.enter}`)
    })

    it('keeps the style of its child', async () => {
      await mountTransition(Transition, { isShown: true, shouldAppear: false })
      expect(child().style.color).toBe('red')
    })

    it('leaves the tree until shown, and once out', async () => {
      const { props } = await mountTransition(Transition, {
        shouldMountOnEnter: true,
        shouldUnmountOnExit: true,
      })
      expect(findChild()).toBeNull()
      props.isShown = true
      await settle()
      expect(findChild()).not.toBeNull()
      props.isShown = false
      await settle()
      await tick(standard)
      expect(findChild()).toBeNull()
    })

    it('emits each moment with the node it moves', async () => {
      const events: [string, unknown][] = []
      const listen = (event: string) => (node: unknown) => events.push([event, node])
      const { props } = await mountTransition(Transition, {
        onEnter: listen('enter'),
        onEntering: listen('entering'),
        onEntered: listen('entered'),
        onExit: listen('exit'),
        onExiting: listen('exiting'),
        onExited: listen('exited'),
      })
      props.isShown = true
      await settle()
      await tick(standard)
      props.isShown = false
      await settle()
      await tick(standard)
      expect(events).toEqual(
        ['enter', 'entering', 'entered', 'exit', 'exiting', 'exited'].map((event) => [
          event,
          child(),
        ])
      )
    })
  })
}
