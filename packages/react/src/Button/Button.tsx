'use client'

import { forwardRef, useContext, type ForwardedRef } from 'react'
import { CircularProgress } from '../CircularProgress'
import { ButtonGroupContext } from '@gild-ui/react-core/ButtonGroup/ButtonGroupContext'
import { styled } from '@gild-ui/react-core/style/styled'
import { getAnchorRel } from '@gild-ui/core/utils'
import { themeDefault } from '@gild-ui/core/theme'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import {
  buttonIconStyles,
  buttonLabelStyles,
  buttonLoaderStyles,
  buttonShouldForwardProp,
  buttonStyles,
  buttonSystemProps,
} from '@gild-ui/shared/styles/Button'
import type { ButtonProps, ButtonSize } from '@gild-ui/react-core/Button/Button.types'

// ─── Internal sub-components ──────────────────────────────────────────────────

const ButtonLabel = styled('span', {
  name: 'Button',
  slot: 'label',
  label: 'ButtonLabel',
  shouldForwardProp: (prop) => prop !== 'invisible',
})<{ invisible?: boolean }>(buttonLabelStyles)

const LoadingCenter = styled('span', { name: 'Button', slot: 'loader', label: 'ButtonLoader' })(
  buttonLoaderStyles
)

const ButtonIcon = styled('span', { name: 'Button', slot: 'icon', label: 'ButtonIcon' })(
  buttonIconStyles
)

// ─── Styled root ──────────────────────────────────────────────────────────────

type ButtonRootProps = Omit<ButtonProps, 'size'> & { size: ButtonSize }

const ButtonRoot = styled('button', {
  name: 'Button',
  label: 'Button',
  shouldForwardProp: buttonShouldForwardProp,
  // Styled-system parsers run after theme styleOverrides/variants, so
  // per-instance props (m, width, fontWeight, ...) always beat the theme.
  systemProps: buttonSystemProps,
})<ButtonRootProps>(...buttonStyles)

// ─── Public component ─────────────────────────────────────────────────────────

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant,
    color,
    size,
    shape,
    gap = 1,
    fontWeight = 'bold',
    letterSpacing = 'tight',
    startIcon,
    endIcon,
    fullWidth,
    loading = false,
    loadingIndicator,
    loadingPosition = 'center',
    children,
    disabled,
    href,
    target,
    rel,
    style,
    className,
    slotProps,
    ...rest
  }: Readonly<ButtonProps>,
  ref: ForwardedRef<HTMLButtonElement>
) {
  // Resolution: explicit prop → enclosing ButtonGroup → theme.components.Button.defaultProps
  // → theme.defaults.* → literal fallback.
  const group = useContext(ButtonGroupContext)
  const theme = useTheme()
  const dp = useDefaultProps('Button')
  const resolvedVariant =
    variant ?? group.variant ?? dp.variant ?? themeDefault(theme, 'buttonVariant', 'contained')
  const resolvedColor = color ?? group.color ?? dp.color ?? themeDefault(theme, 'color', 'primary')
  const resolvedSize = size ?? group.size ?? dp.size ?? themeDefault(theme, 'size', 'md')
  const resolvedShape = shape ?? dp.shape ?? 'square'
  const resolvedFullWidth = fullWidth ?? group.fullWidth ?? false
  const resolvedDisabled = (disabled ?? group.disabled ?? false) || loading

  const indicator = loadingIndicator ?? <CircularProgress size={16} color="inherit" />
  const isCenter = loading && loadingPosition === 'center'
  const start = loading && loadingPosition === 'start' ? indicator : startIcon
  const end = loading && loadingPosition === 'end' ? indicator : endIcon

  return (
    <ButtonRoot
      as={href == null ? undefined : 'a'}
      href={href}
      target={target}
      rel={getAnchorRel(target, rel)}
      variant={resolvedVariant}
      color={resolvedColor}
      size={resolvedSize}
      shape={resolvedShape}
      gap={gap}
      fontWeight={fontWeight}
      letterSpacing={letterSpacing}
      fullWidth={resolvedFullWidth}
      disabled={resolvedDisabled}
      aria-busy={loading || undefined}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
      ref={ref}
    >
      {start != null && <ButtonIcon {...slotProps?.icon}>{start}</ButtonIcon>}
      <ButtonLabel invisible={isCenter} {...slotProps?.label}>
        {children}
      </ButtonLabel>
      {isCenter && <LoadingCenter {...slotProps?.loader}>{indicator}</LoadingCenter>}
      {end != null && <ButtonIcon {...slotProps?.icon}>{end}</ButtonIcon>}
    </ButtonRoot>
  )
})
