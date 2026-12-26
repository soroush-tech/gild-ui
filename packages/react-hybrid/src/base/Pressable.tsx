import {
  createElement,
  useRef,
  type ElementType,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import { getAnchorRel } from '@gild-ui/core/utils'
import { withLayout } from './layout'
import type { Base, BasePressableProps, PressEvent } from './types'

// The element, unstyled: `styled` writes a component's styles in one rule and gives it the class.
const Host = ({ as, ...props }: Record<string, unknown>) => createElement(as as ElementType, props)

/** A pointer event of the web as a phone reports a press: from the element's edges, and the page's. */
const pressOf = (event: PointerEvent<HTMLElement>): PressEvent => {
  const { left, top } = event.currentTarget.getBoundingClientRect()
  return {
    nativeEvent: {
      locationX: event.clientX - left,
      locationY: event.clientY - top,
      pageX: event.pageX,
      pageY: event.pageY,
    },
  }
}

/** A keyboard press of an element that is no button: it clicks it, as a button's own key does. */
const activate = (event: KeyboardEvent<HTMLElement>) => {
  event.preventDefault()
  event.currentTarget.click()
}

/**
 * What can be pressed, on the web: the element `as` names, else an anchor with `href`, else a `button`.
 * A button and an anchor are pressed by the browser's own keys; any other element is made a button to
 * the keyboard (`role`, a tab stop, Enter on the way down and Space on the way up unless its own handler
 * prevented the key, `aria-disabled`).
 * `disabled` reaches only a button, and stops the click of any other element; `onPressIn` and
 * `onPressOut` follow the primary button.
 */
function WebPressable({
  as,
  href,
  target,
  rel,
  type,
  disabled = false,
  focusable,
  role,
  tabIndex,
  onClick,
  onKeyDown,
  onKeyUp,
  onPressIn,
  onPressOut,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  // A phone's area of press: a pointer presses what is drawn.
  hitSlop: _hitSlop,
  ...props
}: Readonly<BasePressableProps>) {
  const isPressing = useRef(false)
  // Space went down held back by the own handler: its way up is no press either.
  const isSpaceHeldBack = useRef(false)
  const element: ElementType = as ?? (href === undefined ? 'button' : 'a')
  const isButton = element === 'button'
  const needsShim = !isButton && element !== 'a'
  const shimTabIndex = disabled ? -1 : 0
  const ownTabIndex = needsShim ? shimTabIndex : undefined

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (disabled) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }
  // A key its own handler held back (`preventDefault()`) is not the press's, as a button's own is not.
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event)
    if (event.key === ' ') isSpaceHeldBack.current = event.defaultPrevented
    if (disabled || event.defaultPrevented) return
    if (event.key === 'Enter') activate(event)
    // Space scrolls the page: it is held back here, and presses on the way up, as a button's does.
    else if (event.key === ' ') event.preventDefault()
  }
  const handleKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyUp?.(event)
    if (disabled || event.key !== ' ') return
    if (isSpaceHeldBack.current) isSpaceHeldBack.current = false
    else activate(event)
  }
  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(event)
    if (event.button !== 0 || disabled) return
    isPressing.current = true
    onPressIn?.(pressOf(event))
  }
  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    if (!isPressing.current) return
    isPressing.current = false
    onPressOut?.(pressOf(event))
  }

  return (
    <Host
      {...props}
      as={element}
      href={href}
      target={target}
      rel={getAnchorRel(target, rel)}
      // Attributes only a button understands: invalid anywhere else.
      type={isButton ? (type ?? 'button') : undefined}
      disabled={isButton ? disabled : undefined}
      role={role ?? (needsShim ? 'button' : undefined)}
      tabIndex={tabIndex ?? (focusable === false ? -1 : ownTabIndex)}
      aria-disabled={needsShim && disabled ? true : props['aria-disabled']}
      onClick={handleClick}
      onKeyDown={needsShim ? handleKeyDown : onKeyDown}
      onKeyUp={needsShim ? handleKeyUp : onKeyUp}
      onPointerDown={handlePointerDown}
      onPointerUp={(event: PointerEvent<HTMLButtonElement>) => {
        onPointerUp?.(event)
        handlePointerUp(event)
      }}
      onPointerLeave={(event: PointerEvent<HTMLButtonElement>) => {
        onPointerLeave?.(event)
        handlePointerUp(event)
      }}
      onPointerCancel={(event: PointerEvent<HTMLButtonElement>) => {
        onPointerCancel?.(event)
        handlePointerUp(event)
      }}
    />
  )
}

// The pressable that tells its layout, as a phone's `Pressable` does.
const LaidPressable = withLayout(WebPressable)

/**
 * What can be pressed: a `button` on the web, an anchor with `href`, or the element `as` names. It takes
 * `onLayout`, as a phone's `Pressable` does.
 */
export const BasePressable: Base<BasePressableProps> = (props) =>
  createElement(LaidPressable, props)
