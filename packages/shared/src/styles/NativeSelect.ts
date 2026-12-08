import type { SpaceProps, LayoutProps } from '@soroush.tech/styled-system'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { get, system, space } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import type {
  NativeSelectBackgroundToken,
  NativeSelectColor,
  NativeSelectOption,
  NativeSelectSize,
  NativeSelectTextColor,
  NativeSelectVariant,
} from '../props/NativeSelect'
import type { StyleTheme, Theme } from '../theme/themes'
import { getFocusRing, getInputMinWidth } from './inputStyles'
import { inputVariantStyles } from './inputVariantStyles'

// --- Root ---------------------------------------------------------------------

/** What the styles of the root read: its resolved props. */
export interface NativeSelectRootProps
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

type RootStyleProps = NativeSelectRootProps & { theme: StyleTheme }

export const nativeSelectShouldForwardProp = createShouldForwardProp([
  ...props,
  'color',
  'textColor',
  'variant',
  'error',
  'disabled',
  'fullWidth',
])

/** The style props of the root: its space, and its width. */
export const nativeSelectSystemProps = [
  space,
  system({ width: true, minWidth: true, maxWidth: true }),
]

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
}: RootStyleProps) => {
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
}: RootStyleProps) => {
  return {
    borderColor: error ? get(theme, 'palette.error.main') : get(theme, `palette.${color}.light`),
  }
}

const focusWithinColor = ({
  theme,
  color = themeDefault(theme, 'color', 'primary'),
  error,
}: RootStyleProps) => {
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
}: RootStyleProps) => ({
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

const layoutStyles = ({ theme, fullWidth, disabled }: RootStyleProps) => ({
  minWidth: getInputMinWidth(theme),
  ...(fullWidth ? ({ display: 'flex', width: '100%' } as const) : {}),
  ...(disabled ? ({ opacity: 0.5, cursor: 'not-allowed', pointerEvents: 'none' } as const) : {}),
})

/** The root, in order: its base, the variant's border, its radius, colors, focus, surface and layout. */
export const nativeSelectStyles = [
  baseStyle,
  inputVariantStyles,
  borderRadiusStyle,
  colorBorder,
  focusWithinColor,
  focusVisibleRing,
  backgroundStyle,
  layoutStyles,
] as const

// --- Native select ------------------------------------------------------------

// `sizeToken`, not `size` - the native <select size> attribute is a row count
// (number) and clashes with our density token; `sizeToken` drives styles only.
/** What the styles of the `<select>` read. */
export interface NativeSelectSelectProps {
  sizeToken: NativeSelectSize
  bg?: NativeSelectBackgroundToken
  textColor?: NativeSelectTextColor
  accent: NativeSelectColor
}

export const nativeSelectShouldForwardSelectProp = (prop: string) =>
  prop !== 'sizeToken' && prop !== 'bg' && prop !== 'textColor' && prop !== 'accent'

// Trailing padding leaves room for the absolutely-positioned dropdown icon.
const sizeVariants = ({ theme, sizeToken }: NativeSelectSelectProps & { theme: StyleTheme }) => {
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
}: NativeSelectSelectProps & { theme: StyleTheme }) => {
  const backgroundColor = get(theme, `background.${bg}`)
  const color = textColor ? get(theme, `text.${textColor}`) : get(theme, `palette.${accent}.main`)
  return {
    backgroundColor,
    color,
    '& option': { backgroundColor, color },
  }
}

/** The `<select>`: borderless in its frame, padded by its size, its surface and options themed. */
export const nativeSelectSelectStyles = [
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
  selectSurface,
] as const

/** The dropdown affordance: at the end of the frame, centered, taking no pointer. */
export const nativeSelectIconStyles = {
  position: 'absolute',
  right: '0.375rem',
  top: '50%',
  transform: 'translateY(-50%)',
  pointerEvents: 'none',
} as const

// --- The choice ---------------------------------------------------------------

/**
 * The option a choice stands for, by its value: the DOM casts option values to strings, so the
 * original value is found again, and a number comes back a number.
 */
export const nativeSelectValueOf = (options: readonly NativeSelectOption[], raw: string) => {
  const match = options.find((option) => String(option.value) === raw)
  return match ? match.value : raw
}

/**
 * The value an uncontrolled select starts at: its default, or - with a placeholder - the empty one
 * that selects the placeholder. Controlled, none.
 */
export const nativeSelectDefault = (
  value: string | number | undefined,
  defaultValue: string | number | undefined,
  placeholder: string | undefined
) => {
  if (value !== undefined) return undefined
  return defaultValue ?? (placeholder === undefined ? undefined : '')
}
