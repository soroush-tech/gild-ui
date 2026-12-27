'use client'

import { forwardRef, type ForwardedRef, type KeyboardEvent, type MouseEvent } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { getAnchorRel } from '@gild-ui/core/utils'
import { themeDefault } from '@gild-ui/core/theme'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import {
  pressableShouldForwardProp,
  pressableStyles,
  pressableSystemProps,
  type PressableStyleProps,
} from '@gild-ui/shared/styles/Pressable'
import type { PressableProps } from '@gild-ui/react-core/Pressable/Pressable.types'

// The root always receives the resolved values from `Pressable`, so the style
// functions can read them without re-defaulting.
type PressableRootProps = PressableProps & Omit<PressableStyleProps, 'theme'>

// ─── Styled root ──────────────────────────────────────────────────────────────

const PressableRoot = styled('div', {
  name: 'Pressable',
  label: 'Pressable',
  shouldForwardProp: pressableShouldForwardProp,
  // Styled-system parsers run after theme styleOverrides/variants, so
  // per-instance props (m, p, width, ...) always beat the theme.
  systemProps: pressableSystemProps,
})<PressableRootProps>(...pressableStyles)

// ─── Public component ─────────────────────────────────────────────────────────

/**
 * An unstyled clickable surface - button semantics (keyboard activation, focus
 * ring, disabled state) with none of a button's looks, so it can wrap arbitrary
 * content without changing its layout. Use it instead of an `onClick` on a
 * `div`, which no keyboard or screen-reader user can reach.
 *
 * It renders a `div` by default, because `<button>` may not legally contain a
 * link, another button, or block-level content - the shim gives that div a
 * `role`, a tab stop, and Enter/Space activation, so it is announced and
 * operated as a button either way. Pass `as="button"` for a native button, or
 * `href` for an anchor; both skip the shim and let the browser do the work.
 *
 * `feedback` picks what happens while it is held: nothing (default), the content
 * dims, or the surface tints.
 */
export const Pressable = forwardRef<HTMLElement, PressableProps>(function Pressable(
  {
    as,
    feedback,
    color,
    activeOpacity,
    href,
    target,
    rel,
    type = 'button',
    disabled = false,
    onClick,
    onKeyDown,
    onKeyUp,
    style,
    className,
    ...rest
  }: Readonly<PressableProps>,
  ref: ForwardedRef<HTMLElement>
) {
  // Resolution: explicit prop → theme.components.Pressable.defaultProps
  // → theme.defaults.* → literal fallback.
  const theme = useTheme()
  const dp = useDefaultProps('Pressable')
  const resolvedFeedback = feedback ?? dp.feedback ?? 'none'
  const resolvedColor = color ?? dp.color ?? themeDefault(theme, 'color', 'primary')
  const resolvedActiveOpacity = activeOpacity ?? dp.activeOpacity ?? 0.7

  const element = as ?? (href == null ? 'div' : 'a')
  const isButton = element === 'button'
  // The browser activates buttons and anchors on its own; every other element
  // needs the role, the tab stop, and Enter/Space written out by hand.
  const needsShim = !isButton && element !== 'a'

  const activate = (event: KeyboardEvent<HTMLElement>) => {
    event.preventDefault()
    event.currentTarget.click()
  }

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    // A native button ignores clicks while disabled; a shimmed element does not.
    if (disabled) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event)
    if (disabled) {
      return
    }
    if (event.key === 'Enter') {
      activate(event)
    } else if (event.key === ' ') {
      // Space scrolls the page by default. Block that here and fire on keyup,
      // which is when a native button activates.
      event.preventDefault()
    }
  }

  const handleKeyUp = (event: KeyboardEvent<HTMLElement>) => {
    onKeyUp?.(event)
    if (!disabled && event.key === ' ') {
      activate(event)
    }
  }

  const shimProps = needsShim
    ? {
        role: 'button',
        tabIndex: disabled ? -1 : 0,
        'aria-disabled': disabled || undefined,
        onKeyDown: handleKeyDown,
        onKeyUp: handleKeyUp,
      }
    : { onKeyDown, onKeyUp }

  return (
    <PressableRoot
      as={element}
      href={href}
      target={target}
      rel={getAnchorRel(target, rel)}
      // Attributes only a native button understands - invalid anywhere else.
      type={isButton ? type : undefined}
      disabled={isButton ? disabled : undefined}
      feedback={resolvedFeedback}
      color={resolvedColor}
      activeOpacity={resolvedActiveOpacity}
      isDisabled={disabled}
      onClick={handleClick}
      {...shimProps}
      {...rest}
      style={style}
      className={className}
      // The root is typed as its default `div`; `as` may make it any element.
      ref={ref as ForwardedRef<HTMLDivElement>}
    />
  )
})
