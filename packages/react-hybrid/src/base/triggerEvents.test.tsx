import type { SyntheticEvent } from 'react'
import { platform } from '../../test/platform'
import { isTriggerTarget, useTriggerEvents } from '.'

type Handler = (event: unknown) => void

/** An event of the platform, with the target a web handler reads. */
const event = (props: Record<string, unknown> = {}) =>
  ({ target: document.body, ...props }) as unknown as SyntheticEvent

describe('useTriggerEvents', () => {
  it("listens for the intents given only, with the platform's events", () => {
    expect(useTriggerEvents({})).toEqual({})
    const intents = {
      onHoverStart: vi.fn(),
      onHoverEnd: vi.fn(),
      onKeyboardFocus: vi.fn(),
      onFocusLeave: vi.fn(),
      onHold: vi.fn(),
      onHoldEnd: vi.fn(),
      onMousePress: vi.fn(),
      onTap: vi.fn(),
    }
    expect(Object.keys(useTriggerEvents(intents, { holdDelay: 500 })).toSorted()).toEqual(
      platform.select({
        web: [
          'onBlur',
          'onClick',
          'onFocus',
          'onMouseEnter',
          'onMouseLeave',
          'onPointerDown',
          'onTouchCancel',
          'onTouchEnd',
          'onTouchStart',
        ],
        native: [
          'delayLongPress',
          'onClick',
          'onHoverIn',
          'onHoverOut',
          'onLongPress',
          'onPressOut',
        ],
      })
    )
  })

  it('tells a hover, its end, and a hold with what is left to wait of its delay', () => {
    const onHoverStart = vi.fn()
    const onHoverEnd = vi.fn()
    const onHold = vi.fn()
    const onHoldEnd = vi.fn()
    const handlers = useTriggerEvents(
      { onHoverStart, onHoverEnd, onHold, onHoldEnd },
      { holdDelay: 500 }
    ) as Record<string, Handler>
    const hover = platform.select({
      web: ['onMouseEnter', 'onMouseLeave'],
      native: ['onHoverIn', 'onHoverOut'],
    })
    handlers[hover[0]](event())
    handlers[hover[1]](event())
    expect(onHoverStart).toHaveBeenCalledOnce()
    expect(onHoverEnd).toHaveBeenCalledOnce()
    handlers[platform.select({ web: 'onTouchStart', native: 'onLongPress' })](event())
    expect(onHold).toHaveBeenCalledWith(expect.anything(), platform.select({ web: 500, native: 0 }))
    expect(handlers.delayLongPress).toBe(platform.select({ web: undefined, native: 500 }))
    handlers[platform.select({ web: 'onTouchEnd', native: 'onPressOut' })](event())
    expect(onHoldEnd).toHaveBeenCalledOnce()
  })

  it("tells the keyboard's focus, its leaving and a press of the mouse, on the web", () => {
    const onKeyboardFocus = vi.fn()
    const onFocusLeave = vi.fn()
    const onMousePress = vi.fn()
    const handlers = useTriggerEvents({
      onKeyboardFocus,
      onFocusLeave,
      onMousePress,
    }) as Record<string, Handler | undefined>
    // The keyboard's focus is the focus `:focus-visible` matches.
    handlers.onFocus?.(event({ target: { matches: () => true } }))
    handlers.onBlur?.(event())
    handlers.onPointerDown?.(event({ pointerType: 'touch' }))
    handlers.onPointerDown?.(event({ pointerType: 'mouse' }))
    const times = platform.select({ web: 1, native: 0 })
    expect(onKeyboardFocus).toHaveBeenCalledTimes(times)
    expect(onFocusLeave).toHaveBeenCalledTimes(times)
    expect(onMousePress).toHaveBeenCalledTimes(times)
  })

  it('tells engaging and releasing: the pointer and the focus on the web, a finger on a phone', () => {
    const onEngage = vi.fn()
    const onRelease = vi.fn()
    const handlers = useTriggerEvents({ onEngage, onRelease }) as Record<string, Handler>
    const [down, up] = platform.select({
      web: ['onMouseEnter', 'onMouseLeave'],
      native: ['onTouchStart', 'onTouchEnd'],
    })
    handlers[down](event())
    handlers[up](event())
    platform.select({
      web: () => {
        // A focus that is not the keyboard's engages it too.
        handlers.onFocus(event({ target: { matches: () => false } }))
        handlers.onBlur(event())
      },
      native: () => handlers.onTouchCancel(event()),
    })()
    expect(onEngage).toHaveBeenCalledTimes(platform.select({ web: 2, native: 1 }))
    expect(onRelease).toHaveBeenCalledTimes(2)
  })

  it("tells a tap, and a finger down on a phone's pressable", () => {
    const onTap = vi.fn()
    const onEngage = vi.fn()
    const handlers = useTriggerEvents({ onTap, onEngage }) as Record<string, Handler | undefined>
    handlers.onClick?.(event())
    handlers.onPressIn?.(event())
    expect(onTap).toHaveBeenCalledOnce()
    expect(onEngage).toHaveBeenCalledTimes(platform.select({ web: 0, native: 1 }))
  })
})

describe('isTriggerTarget', () => {
  it('takes any element on the web, a pressable one on a phone', () => {
    expect(isTriggerTarget({})).toBe(platform.select({ web: true, native: false }))
    expect(isTriggerTarget({ onClick: () => {} })).toBe(true)
    expect(isTriggerTarget({ onPress: () => {} })).toBe(true)
  })
})
