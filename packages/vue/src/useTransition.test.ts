import { Comment, h } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { Fade } from './Fade'
import { child, findChild, mountTransition, settle, tick } from './testing/transition'

const standard = darkTheme.transitions.duration.standard

// A stand-in for `matchMedia`: the reduced-motion query matches as `reduced` says, and tells its
// listeners when it changes.
const stubReducedMotion = (reduced: boolean) => {
  const listeners = new Set<() => void>()
  const query = {
    get matches() {
      return reduced
    },
    addEventListener: vi.fn((_type: string, listener: () => void) => listeners.add(listener)),
    removeEventListener: vi.fn((_type: string, listener: () => void) => listeners.delete(listener)),
  }
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => query)
  )
  return {
    query,
    set: (value: boolean) => {
      reduced = value
      for (const listener of listeners) listener()
    },
  }
}

describe('useTransition', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('ends at once for a user who asked for less motion, and the events still come', async () => {
    stubReducedMotion(true)
    const onEntered = vi.fn()
    const { props } = await mountTransition(Fade, { onEntered })
    props.isShown = true
    await settle()
    expect(child().style.transition).toBe('opacity 0ms cubic-bezier(0.4, 0, 0.2, 1)')
    // A timer of no time still runs after the one that set it.
    await tick(1)
    expect(onEntered).toHaveBeenCalledWith(child())
  })

  it('follows the setting as it changes, and stops listening once unmounted', async () => {
    const motion = stubReducedMotion(false)
    const { wrapper } = await mountTransition(Fade, { isShown: true, shouldAppear: false })
    expect(child().style.transition).toContain(`${standard}ms`)
    motion.set(true)
    await settle()
    expect(child().style.transition).toContain('0ms')
    wrapper.unmount()
    expect(motion.query.removeEventListener).toHaveBeenCalledOnce()
  })

  it('moves where the window cannot answer a media query, and unmounts with no query to leave', async () => {
    vi.stubGlobal('matchMedia', undefined)
    const { wrapper } = await mountTransition(Fade, { isShown: true, shouldAppear: false })
    expect(child().style.transition).toContain(`${standard}ms`)
    wrapper.unmount()
  })

  it('stops its timer once unmounted', async () => {
    const onEntered = vi.fn()
    const { props, wrapper } = await mountTransition(Fade, { onEntered })
    props.isShown = true
    await settle()
    wrapper.unmount()
    await tick(standard)
    expect(onEntered).not.toHaveBeenCalled()
  })

  it('starts the move asked for last when asked twice before it began', async () => {
    const { props } = await mountTransition(Fade)
    props.isShown = true
    await Promise.resolve()
    props.isShown = false
    await settle()
    await tick(standard)
    expect(child().style.visibility).toBe('hidden')
  })

  it('renders nothing, and tells nothing, with no element to move', async () => {
    const onEnter = vi.fn()
    const { props } = await mountTransition(Fade, { onEnter }, () => [h(Comment, 'nothing')])
    props.isShown = true
    await settle()
    await tick(standard)
    expect(findChild()).toBeNull()
    expect(onEnter).not.toHaveBeenCalled()
  })
})
