'use client'

import type { ElementType, Ref } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import { pressableShouldForwardProp } from '@gild-ui/shared/styles/Pressable'
import { border, layout, space, typography } from '@soroush.tech/styled-system'
import { BasePressable } from '../base'
import { useTheme } from '../engine/styleEngine'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { onWeb, systemParsers } from '../style/systemProps'
import { pressableStyles, type PressableStyleProps } from './Pressable.styles'
import type { PressableProps } from '@gild-ui/react-core/Pressable/Pressable.types'

const PressableRoot = styled(BasePressable, {
  name: 'Pressable',
  label: 'Pressable',
  shouldForwardProp: pressableShouldForwardProp,
  // A phone's text takes its type from its own text: the `typography` props are the web's alone.
  systemProps: [...systemParsers([space, layout, border]), ...onWeb([typography])],
})<PressableStyleProps>(...pressableStyles)

/**
 * An unstyled pressable surface, with the semantics of a button and none of its looks: on the web a
 * `div` that is a button to the keyboard (or the element `as` names, or an anchor with `href`), on a
 * phone the platform's pressable. `feedback` picks what shows while it is held. Its props are
 * `@gild-ui/react`'s; `ref` is the element (a phone's pressable on a phone).
 */
export function Pressable({
  as,
  href,
  feedback,
  color,
  activeOpacity,
  disabled = false,
  style,
  className,
  ...rest
}: Readonly<PressableProps & { ref?: Ref<HTMLElement> }>) {
  // Resolution: the prop, then theme.components.Pressable.defaultProps, then theme.defaults, then the literal.
  const theme = useTheme()
  const defaults = useDefaultProps('Pressable')
  const element: ElementType = as ?? (href === undefined ? 'div' : 'a')
  return (
    <PressableRoot
      as={element}
      href={href}
      feedback={feedback ?? defaults.feedback ?? 'none'}
      color={color ?? defaults.color ?? themeDefault(theme, 'color', 'primary')}
      activeOpacity={activeOpacity ?? defaults.activeOpacity ?? 0.7}
      isDisabled={disabled}
      disabled={disabled}
      {...rest}
      {...mergeOverrides({ style, className })}
    />
  )
}
