import { forwardRef, useContext, type ForwardedRef } from 'react'
import { ActivityIndicator, Linking } from 'react-native'
import { at, state } from '@umber-style/react-native'
import { border, space, layout, typography } from '@soroush.tech/styled-system'
import type { TypographyProps } from '@soroush.tech/styled-system'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import { themeDefault } from '@gild-ui/core/theme'
import { ButtonGroupContext } from '@gild-ui/react-core/ButtonGroup/ButtonGroupContext'
import {
  ButtonGroupItemContext,
  buttonGroupItemStyles,
  type ButtonGroupItem,
} from '../ButtonGroup/ButtonGroupItemContext'
import { FormSubmitContext } from '../Form/FormSubmitContext'
import { mergeOverrides } from '../platform/overrides'
import { alpha, styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import type { ButtonSize } from '@gild-ui/shared/props/Button'
import type { ButtonProps } from '@gild-ui/react-core/Button/Button.types'

// The phone's Button, over the same props as the web's: a `Pressable` for the root, a `Text` for the
// label (text takes its color and size from its own element, not from the one around it) and an
// `ActivityIndicator` for `loading`. What the web does with `:hover`, `:focus-visible` and
// `transition` has no phone form; the pressed look is the web's `:active`.

type ButtonRootProps = Omit<ButtonProps, 'size'> & {
  size: ButtonSize
  groupItem?: ButtonGroupItem | null
}

const shouldForwardProp = createShouldForwardProp([
  ...props,
  'variant',
  'size',
  'shape',
  'fullWidth',
  'loading',
  'loadingPosition',
  'startIcon',
  'endIcon',
  'loadingIndicator',
  'groupItem',
])

interface ButtonLabelProps extends TypographyProps {
  invisible?: boolean
  variant?: ButtonProps['variant']
  color: keyof Theme['palette']
  size: ButtonSize
}

// The text of the button: the label owns the color, the size and the `typography` props.
const ButtonLabel = styled('span', {
  name: 'Button',
  slot: 'label',
  label: 'ButtonLabel',
  shouldForwardProp: (prop) => !['invisible', 'variant', 'color', 'size'].includes(prop),
  systemProps: [typography],
})<ButtonLabelProps>(({ theme, variant = 'contained', color, size, invisible }) => {
  const { main, contrastText } = theme.palette[color]
  return {
    color: variant === 'contained' ? contrastText : main,
    fontSize: theme.fontSizes[theme.sizes[size].fontSize],
    textTransform: 'uppercase',
    // Kept in the accessibility tree while the loader shows, so the button keeps its name.
    ...(invisible && { opacity: 0 }),
  }
})

const LoadingCenter = styled('div', { name: 'Button', slot: 'loader', label: 'ButtonLoader' })({
  position: 'absolute',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  alignItems: 'center',
  justifyContent: 'center',
})

const ButtonIcon = styled('div', { name: 'Button', slot: 'icon', label: 'ButtonIcon' })({
  alignItems: 'center',
  flexShrink: 0,
})

const baseStyles = {
  position: 'relative',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  // The root names the state it reads, so the platform's Pressable reports it to the styles below.
  ...at(state('pressed'), {}),
  ...at(state('disabled'), { opacity: 0.5 }),
} as const

const sizeVariants = ({ theme, size }: ButtonRootProps & { theme: StyleTheme }) => {
  const s = theme.sizes[size]
  return {
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
  }
}

const variantStyles = ({
  variant = 'contained',
  theme,
  color = themeDefault(theme, 'color', 'primary'),
}: ButtonProps & { theme: StyleTheme }) => {
  const { main, dark } = theme.palette[color]
  const outline = { borderWidth: theme.borderWidths.thin, borderStyle: 'solid' } as const
  if (variant === 'contained') {
    // The transparent border keeps contained the size of outlined.
    return {
      backgroundColor: main,
      ...outline,
      borderColor: 'transparent',
      ...at(state('pressed'), { backgroundColor: dark }),
    }
  }
  return {
    backgroundColor: 'transparent',
    ...outline,
    borderColor: variant === 'outlined' ? main : 'transparent',
    ...at(state('pressed'), { backgroundColor: alpha(main, 0.125) }),
  }
}

// square → 0  /  rounded → themeDefault(theme, 'borderRadius', 'md')  /  pill → a radius no button reaches
const shapeVariants = ({ shape = 'square', theme }: ButtonProps & { theme: StyleTheme }) => {
  if (shape === 'pill') return { borderRadius: 9999 }
  if (shape === 'rounded') {
    return { borderRadius: theme.radii[themeDefault(theme, 'borderRadius', 'md')] }
  }
  return { borderRadius: 0 }
}

const fullWidthStyles = ({ fullWidth }: ButtonProps) => (fullWidth ? { width: '100%' } : {})

// layout's built-in `size` shorthand maps to width+height - strip it so Button's own `size` prop
// (sm/md/lg) doesn't bleed into layout. The key is removed, not set to undefined: on a phone an
// undefined value of a later style replaces the earlier one (the web drops it).
const safeLayout = ({ size: _size, ...props }: ButtonProps & { theme?: StyleTheme }) =>
  layout(props)

const ButtonRoot = styled('button', {
  name: 'Button',
  label: 'Button',
  shouldForwardProp,
  // Styled-system parsers run after theme styleOverrides/variants, so per-instance props
  // (m, width, ...) always beat the theme.
  systemProps: [space, safeLayout, border],
})<ButtonRootProps>(
  baseStyles,
  sizeVariants,
  variantStyles,
  shapeVariants,
  fullWidthStyles,
  // Its place in a group, which the web's group writes with selectors.
  buttonGroupItemStyles
)

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant,
    color,
    size,
    shape,
    gap = 1,
    fontFamily,
    fontSize,
    fontWeight = 'bold',
    fontStyle,
    letterSpacing = 'tight',
    lineHeight,
    textAlign,
    startIcon,
    endIcon,
    fullWidth,
    loading = false,
    loadingIndicator,
    loadingPosition = 'center',
    children,
    disabled,
    href,
    type,
    onClick,
    style,
    className,
    slotProps,
    // A link opens in the system, whatever its target and rel.
    target: _target,
    rel: _rel,
    ...rest
  }: Readonly<ButtonProps>,
  ref: ForwardedRef<HTMLButtonElement>
) {
  // Resolution: explicit prop → enclosing ButtonGroup → theme.components.Button.defaultProps
  // → theme.defaults.* → literal fallback.
  const group = useContext(ButtonGroupContext)
  const groupItem = useContext(ButtonGroupItemContext)
  const form = useContext(FormSubmitContext)
  const theme = useTheme()
  const dp = useDefaultProps('Button')
  const resolvedVariant =
    variant ?? group.variant ?? dp.variant ?? themeDefault(theme, 'buttonVariant', 'contained')
  const resolvedColor = color ?? group.color ?? dp.color ?? themeDefault(theme, 'color', 'primary')
  const resolvedSize = size ?? group.size ?? dp.size ?? themeDefault(theme, 'size', 'md')
  const resolvedShape = shape ?? dp.shape ?? 'square'
  const resolvedFullWidth = fullWidth ?? group.fullWidth ?? false
  const resolvedDisabled = (disabled ?? group.disabled ?? false) || loading

  const { main, contrastText } = theme.palette[resolvedColor]
  // The props of `typography` are the label's; one that is not given is left out, not undefined.
  const text = Object.fromEntries(
    Object.entries({
      fontFamily,
      fontSize,
      fontWeight,
      fontStyle,
      letterSpacing,
      lineHeight,
      textAlign,
    }).filter(([, value]) => value !== undefined)
  )
  const indicator = loadingIndicator ?? (
    <ActivityIndicator size="small" color={resolvedVariant === 'contained' ? contrastText : main} />
  )
  const isCenter = loading && loadingPosition === 'center'
  const start = loading && loadingPosition === 'start' ? indicator : startIcon
  const end = loading && loadingPosition === 'end' ? indicator : endIcon

  return (
    <ButtonRoot
      ref={ref}
      role={href === undefined ? 'button' : 'link'}
      variant={resolvedVariant}
      color={resolvedColor}
      size={resolvedSize}
      shape={resolvedShape}
      gap={gap}
      fullWidth={resolvedFullWidth}
      groupItem={groupItem}
      disabled={resolvedDisabled}
      aria-busy={loading || undefined}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
      onClick={(event) => {
        if (href !== undefined) void Linking.openURL(href)
        onClick?.(event)
        // In a form, a button submits it unless its type says otherwise, as on the web.
        if (href === undefined && type !== 'button' && type !== 'reset') form?.submit(event)
      }}
    >
      {start != null && <ButtonIcon {...mergeOverrides(slotProps?.icon)}>{start}</ButtonIcon>}
      <ButtonLabel
        variant={resolvedVariant}
        color={resolvedColor}
        size={resolvedSize}
        invisible={isCenter}
        {...text}
        {...mergeOverrides(slotProps?.label)}
      >
        {children}
      </ButtonLabel>
      {isCenter && (
        <LoadingCenter {...mergeOverrides(slotProps?.loader)}>{indicator}</LoadingCenter>
      )}
      {end != null && <ButtonIcon {...mergeOverrides(slotProps?.icon)}>{end}</ButtonIcon>}
    </ButtonRoot>
  )
})
