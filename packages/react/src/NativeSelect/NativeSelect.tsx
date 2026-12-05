'use client'

import { type ChangeEvent, type SelectHTMLAttributes } from 'react'
import { useFormControl } from '../FormControl'
import { Icon, type IconName, type IconProps } from '../Icon'
import type { SpaceProps, LayoutProps } from '@soroush.tech/styled-system'
import { styled } from '../style/styled'
import { mergeOverrides, type SlotProps, type StyleOverride } from '#overrides'
import type { NativeSelectSlot } from './NativeSelect.types'
import { type StyleTheme, type Theme } from '../theme/themes'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import { get, system, space } from '@soroush.tech/styled-system'
import { useTheme } from '../styleEngine'
import { inputVariantStyles } from '../utils/inputVariantStyles'
import { themeDefault } from '@gild-ui/core/theme'
import { getFocusRing, getInputMinWidth } from '../utils/inputStyles'
import { splitAttributes } from '../utils/splitAttributes'

export type NativeSelectColor = keyof Theme['palette']
export type NativeSelectTextColor = keyof Theme['text']
export type NativeSelectBackgroundToken = keyof Theme['background']
export type NativeSelectVariant = 'default' | 'outlined' | 'text' | 'underline'
export type NativeSelectSize = keyof Theme['sizes']

export interface NativeSelectOption {
  label: string
  value: string | number
}

export interface NativeSelectProps
  extends SpaceProps, Pick<LayoutProps, 'width' | 'minWidth' | 'maxWidth'> {
  /** The options to populate the select with. */
  options: NativeSelectOption[]
  /** Controlled value - matches an option's `value`. */
  value?: string | number
  /** Uncontrolled initial value. */
  defaultValue?: string | number
  /** Fired with the selected option's original `value` (number values stay numbers). */
  onChange?: (value: string | number) => void
  /** Empty-state label rendered as a disabled first option, shown while nothing is selected. */
  placeholder?: string
  /** Corner radius - applies only to `default` and `outlined` variants. Resolves against `theme.radii`. */
  borderRadius?: keyof Theme['radii']
  /** Focus/active border color - resolves to `theme.palette[color].main`. Default: 'primary', overridable via `theme.defaults.color`. */
  color?: NativeSelectColor
  /** Text color of the selected value - resolves against `theme.text`. Default: the accent `color`'s `main`. */
  textColor?: NativeSelectTextColor
  /** Background color - resolves against `theme.background`. Default: `'terminal'`. */
  bg?: NativeSelectBackgroundToken
  /** Disables the select. */
  disabled?: boolean
  /** Marks the field as invalid - applies error border color. */
  error?: boolean
  /** Stretches the root to fill its container. */
  fullWidth?: boolean
  /** Dropdown affordance icon. Default: `'expand_more'`. */
  iconName?: IconName
  /** Extra props for the dropdown icon. */
  iconProps?: Omit<IconProps, 'name'>
  /** Extra attributes spread onto the native `<select>`. Explicit top-level props, `data-*` and `aria-*` too, take priority. */
  selectProps?: Omit<SelectHTMLAttributes<HTMLSelectElement>, 'style'>
  id?: string
  name?: string
  required?: boolean
  /** Controls padding and font size. Default: 'md', overridable via `theme.defaults.size`. */
  size?: NativeSelectSize
  /**
   * Visual style of the select.
   * - `outlined` / `default` - full border box (default)
   * - `underline` - border on bottom only
   * - `text` - no border, transparent background
   */
  variant?: NativeSelectVariant
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<NativeSelectSlot>
  /** On the `<select>`, as every `aria-*` attribute: the element the user works. */
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  /** On the `<select>`, as every `data-*` attribute. `slotProps.root` puts one on the frame. */
  'data-testid'?: string
}

// ─── Root ─────────────────────────────────────────────────────────────────────

interface NativeSelectRootProps
  extends SpaceProps, Pick<LayoutProps, 'width' | 'minWidth' | 'maxWidth'> {
  color?: NativeSelectColor
  textColor?: NativeSelectTextColor
  bg?: NativeSelectBackgroundToken
  variant?: NativeSelectVariant
  error?: boolean
  disabled?: boolean
  fullWidth?: boolean
  borderRadius?: keyof Theme['radii']
}

const shouldForwardProp = createShouldForwardProp([
  ...props,
  'color',
  'textColor',
  'variant',
  'error',
  'disabled',
  'fullWidth',
])

const baseStyle = {
  position: 'relative' as const,
  display: 'inline-flex',
  alignItems: 'center' as const,
  transition: 'border-color 0.15s ease',
}

// Without a `textColor` the value is set in the accent `color`, as a Select's is.
const backgroundStyle = ({
  theme,
  textColor,
  color = themeDefault(theme, 'color', 'primary'),
  bg = themeDefault(theme, 'inputBg', 'terminal'),
}: NativeSelectRootProps & { theme: StyleTheme }) => {
  return {
    backgroundColor: get(theme, `background.${bg}`),
    color: textColor ? get(theme, `text.${textColor}`) : get(theme, `palette.${color}.main`),
    fontFamily: get(theme, 'fonts.body'),
    fontSize: get(theme, 'fontSizes.1'),
    lineHeight: get(theme, 'lineHeights.base'),
  }
}

const colorBorder = ({
  theme,
  color = themeDefault(theme, 'color', 'primary'),
  error,
}: NativeSelectRootProps & { theme: StyleTheme }) => {
  return {
    borderColor: error ? get(theme, 'palette.error.main') : get(theme, `palette.${color}.light`),
  }
}

const focusWithinColor = ({
  theme,
  color = themeDefault(theme, 'color', 'primary'),
  error,
}: NativeSelectRootProps & { theme: StyleTheme }) => {
  return {
    '&:focus-within': {
      borderColor: error ? get(theme, 'palette.error.main') : get(theme, `palette.${color}.main`),
    },
  }
}

// Keyboard-only focus ring on the wrapper (the inner select keeps `outline: none`).
const focusVisibleRing = ({
  theme,
  color = themeDefault(theme, 'color', 'primary'),
  error,
}: NativeSelectRootProps & { theme: StyleTheme }) => ({
  '&:has(:focus-visible)': getFocusRing(theme, color, error),
})

const borderRadiusStyle = ({
  variant: v = 'default',
  borderRadius,
  theme,
}: NativeSelectRootProps & { theme?: StyleTheme }) => {
  if (v === 'underline' || v === 'text' || !borderRadius) return {}
  return { borderRadius: get(theme, `radii.${borderRadius}`) }
}

const layoutStyles = ({
  theme,
  fullWidth,
  disabled,
}: NativeSelectRootProps & { theme: StyleTheme }) => ({
  minWidth: getInputMinWidth(theme),
  ...(fullWidth ? ({ display: 'flex', width: '100%' } as const) : {}),
  ...(disabled ? ({ opacity: 0.5, cursor: 'not-allowed', pointerEvents: 'none' } as const) : {}),
})

const widthStyles = system({ width: true, minWidth: true, maxWidth: true })

const NativeSelectRoot = styled('div', {
  name: 'NativeSelect',
  label: 'NativeSelect',
  shouldForwardProp,
  systemProps: [space, widthStyles],
})<NativeSelectRootProps>(
  baseStyle,
  inputVariantStyles,
  borderRadiusStyle,
  colorBorder,
  focusWithinColor,
  focusVisibleRing,
  backgroundStyle,
  layoutStyles
)

// ─── Native select ────────────────────────────────────────────────────────────

// `sizeToken`, not `size` - the native <select size> attribute is a row count
// (number) and clashes with our density token; `sizeToken` drives styles only.
type StyledNativeSelectProps = {
  sizeToken: NativeSelectSize
  bg?: NativeSelectBackgroundToken
  textColor?: NativeSelectTextColor
  accent: NativeSelectColor
}

const shouldForwardNativeSelectProps = (prop: string) =>
  prop !== 'sizeToken' && prop !== 'bg' && prop !== 'textColor' && prop !== 'accent'

// Trailing padding leaves room for the absolutely-positioned dropdown icon.
const sizeVariants = ({ theme, sizeToken }: StyledNativeSelectProps & { theme: StyleTheme }) => {
  const s = theme.sizes[sizeToken]
  return {
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: `calc(${theme.space[s.paddingRight]} + 1.5rem)`,
    fontSize: theme.fontSizes[s.fontSize],
  }
}

// The native dropdown popup ignores the wrapper's background - the open list is
// painted by the <select>/<option> themselves. Theme the select surface (and its
// options) directly from `bg`/`textColor` so the popup that opens below matches.
// Chromium/Firefox honor these; the option hover highlight stays OS-controlled.
const selectSurface = ({
  theme,
  bg = themeDefault(theme, 'inputBg', 'terminal'),
  textColor,
  accent,
}: StyledNativeSelectProps & { theme: StyleTheme }) => {
  const backgroundColor = get(theme, `background.${bg}`)
  const color = textColor ? get(theme, `text.${textColor}`) : get(theme, `palette.${accent}.main`)
  return {
    backgroundColor,
    color,
    '& option': { backgroundColor, color },
  }
}

const StyledNativeSelect = styled('select', {
  name: 'NativeSelect',
  slot: 'select',
  label: 'NativeSelectSelect',
  shouldForwardProp: shouldForwardNativeSelectProps,
})<StyledNativeSelectProps>(
  {
    appearance: 'none',
    flex: 1,
    minWidth: 0,
    width: '100%',
    border: 'none',
    borderRadius: 'inherit',
    outline: 'none',
    fontFamily: 'inherit',
    lineHeight: 'inherit',
    cursor: 'pointer',
    '&:disabled': {
      cursor: 'not-allowed',
    },
  },
  sizeVariants,
  selectSurface
)

const DropdownIcon = styled(Icon, {
  name: 'NativeSelect',
  slot: 'icon',
  label: 'NativeSelectIcon',
})({
  position: 'absolute',
  right: '0.375rem',
  top: '50%',
  transform: 'translateY(-50%)',
  pointerEvents: 'none',
})

// ─── Public component ─────────────────────────────────────────────────────────

export function NativeSelect({
  options,
  value,
  defaultValue,
  onChange,
  placeholder,
  borderRadius,
  color: colorProp,
  textColor: textColorProp,
  bg,
  disabled: disabledProp,
  error: errorProp,
  fullWidth: fullWidthProp,
  iconName = 'expand_more',
  iconProps,
  selectProps,
  id: idProp,
  name,
  required: requiredProp,
  size: sizeProp,
  variant: variantProp,
  className,
  style,
  slotProps,
  'aria-describedby': ariaDescribedby,
  ...rest
}: Readonly<NativeSelectProps>) {
  // The `data-*` and `aria-*` attributes go to the `<select>`, the element the user works; the style
  // props and `style` and `className` go to the frame, the visible box around it.
  const [attributes, spaceProps] = splitAttributes(rest)
  // Resolve form-field props through context (Form → FormControl → explicit).
  const fc = useFormControl({
    id: idProp,
    error: errorProp,
    disabled: disabledProp,
    required: requiredProp,
    size: sizeProp,
    fullWidth: fullWidthProp,
    color: colorProp,
    textColor: textColorProp,
  })
  const { id, error, disabled, required, size, fullWidth } = fc
  const theme = useTheme()
  const color = fc.color ?? themeDefault(theme, 'color', 'primary')
  // Left undefined so the value falls back to the accent color's `main`.
  const textColor = fc.textColor
  const variant = variantProp ?? themeDefault(theme, 'inputVariant', 'default')

  // The DOM casts option values to strings - map back to the option's original
  // value so numeric options round-trip as numbers.
  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const match = options.find((option) => String(option.value) === event.target.value)
    onChange?.(match ? match.value : event.target.value)
  }

  // With a placeholder, an empty selection must resolve to the placeholder option.
  const placeholderFallback = placeholder !== undefined ? '' : undefined
  const uncontrolledDefault =
    value === undefined ? (defaultValue ?? placeholderFallback) : undefined

  return (
    <NativeSelectRoot
      color={color}
      textColor={textColor}
      bg={bg}
      variant={variant}
      error={error}
      disabled={disabled}
      fullWidth={fullWidth}
      borderRadius={borderRadius}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...spaceProps}
    >
      <StyledNativeSelect
        {...selectProps}
        {...mergeOverrides({ className: selectProps?.className }, slotProps?.select)}
        {...attributes}
        id={id}
        name={name}
        disabled={disabled}
        required={required}
        sizeToken={size}
        bg={bg}
        textColor={textColor}
        accent={color}
        value={value}
        defaultValue={uncontrolledDefault}
        onChange={handleChange}
        aria-describedby={
          ariaDescribedby ?? selectProps?.['aria-describedby'] ?? fc['aria-describedby']
        }
      >
        {placeholder !== undefined && (
          <option value="" disabled hidden>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={String(option.value)} value={String(option.value)}>
            {option.label}
          </option>
        ))}
      </StyledNativeSelect>
      <DropdownIcon
        name={iconName}
        size={size}
        color="inherit"
        {...iconProps}
        {...mergeOverrides(
          { className: iconProps?.className, style: iconProps?.style },
          slotProps?.icon
        )}
      />
    </NativeSelectRoot>
  )
}
