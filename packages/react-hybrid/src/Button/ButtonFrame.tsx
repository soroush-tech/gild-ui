'use client'

import {
  useContext,
  type ComponentProps,
  type ComponentType,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import { ColorScope, FormSubmitContext } from '../base'
import { ButtonGroupContext } from '../ButtonGroup/ButtonGroupContext'
import { ButtonGroupItemContext } from '../ButtonGroup/ButtonGroupItemContext'
import { CircularProgress } from '../CircularProgress'
import { useTheme } from '../engine/styleEngine'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { mergeOverrides } from '../style/overrides'
import { ButtonIcon, ButtonLabel, ButtonLoader, type ButtonRoot } from './buttonParts'
import type { ButtonProps } from '@gild-ui/react-core/Button/Button.types'

/**
 * The props of the frame: a button's, and what Fab and ToggleButton draw differently. `RootProps` are
 * the props of the root's own styles, beyond `ButtonRoot`'s, which `rootProps` gives.
 */
export type ButtonFrameProps<RootProps extends object = object> = ButtonProps & {
  /** The root: `ButtonRoot`, or a component made by `styled(ButtonRoot)`. */
  root: ComponentType<ComponentProps<typeof ButtonRoot> & RootProps>
  /** Props of the root's own styles (Fab's `fabVariant`, ToggleButton's `isSelected`), which its filter keeps from the element. */
  rootProps?: RootProps
  /** The colour of its texts and icons on a phone, in place of its variant's. */
  tone?: string
  /** The label part: `ButtonLabel`, or a component that renders it (Fab's cut line). */
  label?: typeof ButtonLabel
  /** What the label is drawn in (Fab's clip), around the label part. */
  around?: (label: ReactNode) => ReactNode
  ref?: Ref<HTMLButtonElement>
}

/** The children as they are, when nothing is drawn around the label. */
const asIs = (label: ReactNode) => label

/**
 * What Button, Fab and ToggleButton render: the root with its resolved props, its icons, its label and
 * its loading indicator, in the order icon, label, loader, icon. In a form on a phone, a press of a
 * button whose type is not `button` or `reset` submits it; on the web the browser does.
 */
export function ButtonFrame(props: Readonly<ButtonFrameProps>): ReactNode
export function ButtonFrame<RootProps extends object>(
  props: Readonly<ButtonFrameProps<RootProps> & { rootProps: RootProps }>
): ReactNode
export function ButtonFrame({
  root: Root,
  rootProps,
  tone,
  label: Label = ButtonLabel,
  around = asIs,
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
  type,
  onClick,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<ButtonFrameProps>) {
  // Resolution: explicit prop -> enclosing ButtonGroup -> theme.components.Button.defaultProps
  // -> theme.defaults.* -> literal fallback.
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

  // The type props: the web's root has them, which its texts inherit; a phone's label.
  const text = { fontFamily, fontSize, fontWeight, fontStyle, letterSpacing, lineHeight, textAlign }
  const { main, contrastText } = theme.palette[resolvedColor]
  const indicator = loadingIndicator ?? <CircularProgress size={16} color="inherit" />
  const isCenter = loading && loadingPosition === 'center'
  const start = loading && loadingPosition === 'start' ? indicator : startIcon
  const end = loading && loadingPosition === 'end' ? indicator : endIcon

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    // A phone's form has no submit of its own: its button asks for it, unless its type says otherwise.
    if (rest.href === undefined && type !== 'button' && type !== 'reset') form?.submit(event)
  }

  return (
    <Root
      // A `button` submits its form unless its type says otherwise, as one with no type does.
      type={type ?? 'submit'}
      variant={resolvedVariant}
      color={resolvedColor}
      size={resolvedSize}
      shape={resolvedShape}
      gap={gap}
      fullWidth={resolvedFullWidth}
      groupItem={groupItem}
      disabled={resolvedDisabled}
      aria-busy={loading || undefined}
      {...text}
      {...rootProps}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
      onClick={handleClick}
    >
      <ColorScope color={tone ?? (resolvedVariant === 'contained' ? contrastText : main)}>
        {start != null && <ButtonIcon {...mergeOverrides(slotProps?.icon)}>{start}</ButtonIcon>}
        {around(
          <Label
            size={resolvedSize}
            invisible={isCenter}
            {...text}
            {...mergeOverrides(slotProps?.label)}
          >
            {children}
          </Label>
        )}
        {isCenter && (
          <ButtonLoader {...mergeOverrides(slotProps?.loader)}>{indicator}</ButtonLoader>
        )}
        {end != null && <ButtonIcon {...mergeOverrides(slotProps?.icon)}>{end}</ButtonIcon>}
      </ColorScope>
    </Root>
  )
}
