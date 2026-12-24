import { forwardRef, type ForwardedRef } from 'react'
import { Linking } from 'react-native'
import { at, state } from '@umber-style/react-native'
import { border, layout, space } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { mergeOverrides } from '../platform/overrides'
import { alpha, styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import {
  pressableShouldForwardProp,
  type PressableStyleProps,
} from '@gild-ui/shared/styles/Pressable'
import type { PressableProps } from '@gild-ui/react-core/Pressable/Pressable.types'

// The phone's Pressable, over the same props as the web's: the platform `Pressable`, which is a button
// to the screen reader and reports when a finger holds it. The web's `:active` feedback is its pressed
// state; it strips no native look, as a phone's view has none, and lays its content out as a view
// does. `:focus-visible`, `cursor` and `transition` have no phone form.

type PressableRootProps = PressableProps & Omit<PressableStyleProps, 'theme'>

// The root names the state it reads, so the platform's Pressable reports it to the styles below.
const baseStyles = { ...at(state('pressed'), {}) }

const feedbackStyles = ({
  theme,
  feedback,
  color,
  activeOpacity,
  isDisabled,
}: PressableStyleProps) => {
  if (isDisabled || feedback === 'none') return {}
  if (feedback === 'opacity') return at(state('pressed'), { opacity: activeOpacity })
  return at(state('pressed'), { backgroundColor: alpha(theme.palette[color].main, 0.125) })
}

const PressableRoot = styled('button', {
  name: 'Pressable',
  label: 'Pressable',
  shouldForwardProp: pressableShouldForwardProp,
  // Styled-system parsers run after theme styleOverrides/variants, so per-instance props (m, p,
  // width, ...) always beat the theme. A phone's text takes its type from its own `Text`: the
  // `typography` props are not the root's.
  systemProps: [space, layout, border],
})<PressableRootProps>(baseStyles, feedbackStyles)

/**
 * An unstyled pressable surface: the platform `Pressable`, a button to the screen reader (a link with
 * `href`), with the feedback of `feedback` while a finger holds it.
 */
export const Pressable = forwardRef<HTMLElement, PressableProps>(function Pressable(
  {
    feedback,
    color,
    activeOpacity,
    href,
    disabled = false,
    onClick,
    style,
    className,
    // The platform Pressable is the element; a link opens in the system, whatever its target and
    // rel; a phone has no keys or button types.
    as: _as,
    target: _target,
    rel: _rel,
    type: _type,
    onKeyDown: _onKeyDown,
    onKeyUp: _onKeyUp,
    ...rest
  }: Readonly<PressableProps>,
  ref: ForwardedRef<HTMLElement>
) {
  // Resolution: explicit prop → theme.components.Pressable.defaultProps → theme.defaults.* →
  // literal fallback.
  const theme = useTheme()
  const dp = useDefaultProps('Pressable')
  return (
    <PressableRoot
      ref={ref as ForwardedRef<HTMLButtonElement>}
      role={href === undefined ? 'button' : 'link'}
      feedback={feedback ?? dp.feedback ?? 'none'}
      color={color ?? dp.color ?? themeDefault(theme, 'color', 'primary')}
      activeOpacity={activeOpacity ?? dp.activeOpacity ?? 0.7}
      isDisabled={disabled}
      disabled={disabled}
      {...rest}
      {...mergeOverrides({ style, className })}
      onClick={(event) => {
        if (href !== undefined) void Linking.openURL(href)
        onClick?.(event)
      }}
    />
  )
})
