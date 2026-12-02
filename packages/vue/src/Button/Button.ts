import { defineComponent, h, type ButtonHTMLAttributes, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { alpha, styled } from '../styled'
import { declare, flag, rootProps, type Listeners, type SharedProps, type Slot } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { Spinner } from './Spinner'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import { border, space, layout, typography } from '@soroush.tech/styled-system'
import { getAnchorRel } from '@gild-ui/core/utils'
import { themeDefault } from '@gild-ui/core/theme'
import type { StyleTheme } from '../../../react/src/theme/themes'
import type {
  ButtonProps as SharedButtonProps,
  ButtonSize,
} from '../../../react/src/Button/Button.types'

export type {
  ButtonColor,
  ButtonLoadingPosition,
  ButtonOwnerState,
  ButtonShape,
  ButtonSize,
  ButtonSlot,
  ButtonThemeConfig,
  ButtonVariant,
  GapToken,
} from '../../../react/src/Button/Button.types'

/**
 * The props of `Button`: the shared props of `@gild-ui/react` without the icons and the loading
 * indicator, which are slots, and a listener for each DOM event of the element.
 */
export type ButtonProps = SharedProps<
  SharedButtonProps,
  'startIcon' | 'endIcon' | 'loadingIndicator'
> &
  Listeners<ButtonHTMLAttributes>

/** The slots of the `Button` component: the label, the icons and the loading indicator. */
export interface ButtonSlots {
  default?: Slot
  startIcon?: Slot
  endIcon?: Slot
  loadingIndicator?: Slot
}

const shouldForwardProp = createShouldForwardProp([
  ...props,
  'variant',
  'size',
  'shape',
  'fullWidth',
  'loading',
  'loadingPosition',
])

// --- Internal sub-components -------------------------------------------------

const ButtonLabel = styled('span', {
  name: 'Button',
  slot: 'label',
  label: 'ButtonLabel',
  shouldForwardProp: (prop) => prop !== 'invisible',
})(({ invisible }: { invisible?: boolean }) => ({
  display: 'inherit',
  alignItems: 'inherit',
  justifyContent: 'inherit',
  // opacity: 0 keeps text in the accessibility tree (unlike visibility: hidden),
  // so the button retains its accessible name while loading.
  ...(invisible && { opacity: 0 }),
}))

const LoadingCenter = styled('span', { name: 'Button', slot: 'loader', label: 'ButtonLoader' })({
  position: 'absolute',
  left: '50%',
  top: '50%',
  transform: 'translate(-50%, -50%)',
  display: 'flex',
  alignItems: 'center',
})

const ButtonIcon = styled('span', { name: 'Button', slot: 'icon', label: 'ButtonIcon' })({
  display: 'inline-flex',
  alignItems: 'center',
  fontSize: 'inherit',
  lineHeight: 'inherit',
  flexShrink: 0,
})

// --- Styling functions -------------------------------------------------------

// Truly static - no theme access needed; textTransform is invariant for all buttons
const baseStyles = {
  appearance: 'none' as const,
  outline: 'none',
  cursor: 'pointer',
  position: 'relative' as const,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: 'inherit',
  textTransform: 'uppercase' as const,
  // No-op for <button>; strips the default underline when rendered as <a> via href.
  textDecoration: 'none',
  lineHeight: 1,
  transition:
    'background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, opacity 0.15s ease',
  '&:disabled': {
    cursor: 'not-allowed',
    opacity: 0.5,
  },
}

type ButtonRootProps = Omit<ButtonProps, 'size'> & { size: ButtonSize }

const sizeVariants = ({ theme, size }: ButtonRootProps & { theme: StyleTheme }) => {
  const s = theme.sizes[size]
  return {
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
    fontSize: theme.fontSizes[s.fontSize],
  }
}

const variantStyles = ({
  variant = 'contained',
  theme,
  color = themeDefault(theme, 'color', 'primary'),
}: ButtonProps & { theme: StyleTheme }) => {
  const { main, dark, contrastText } = theme.palette[color]

  if (variant === 'contained') {
    return {
      backgroundColor: main,
      color: contrastText,
      // Transparent border keeps contained the same size as outlined (border-box accounts for it)
      border: `${theme.borderWidths.thin} solid transparent`,
      '&:hover:not(:disabled)': { backgroundColor: dark },
      '&:active:not(:disabled)': { backgroundColor: dark },
    }
  }

  const hoverBg = alpha(main, 0.08)
  const activeBg = alpha(main, 0.125)
  const borderColor = variant === 'outlined' ? main : 'transparent'
  return {
    backgroundColor: 'transparent',
    color: main,
    border: `${theme.borderWidths.thin} solid ${borderColor}`,
    '&:hover:not(:disabled)': { backgroundColor: hoverBg },
    '&:active:not(:disabled)': { backgroundColor: activeBg },
  }
}

// square -> 0  /  rounded -> themeDefault(theme, 'borderRadius', 'md')  /  pill -> 9999px
const shapeVariants = ({ shape = 'square', theme }: ButtonProps & { theme: StyleTheme }) => {
  if (shape === 'pill') {
    return { borderRadius: '9999px' }
  }
  if (shape === 'rounded') {
    return { borderRadius: theme.radii[themeDefault(theme, 'borderRadius', 'md')] }
  }
  return { borderRadius: 0 }
}

const fullWidthStyles = ({ fullWidth }: ButtonProps) => (fullWidth ? { width: '100%' } : {})

// Keyboard-only focus ring in the brand primary color. `outline: none` stays the
// resting base (above), so pointer clicks show no ring.
const focusVisibleStyles = ({ theme }: { theme: StyleTheme }) => ({
  '&:focus-visible': {
    outline: `2px solid ${theme.palette[themeDefault(theme, 'color', 'primary')].main}`,
    outlineOffset: '2px',
  },
})

// layout's built-in `size` shorthand maps to width+height - strip it so Button's
// own `size` prop (sm/md/lg) doesn't bleed into layout CSS.
const safeLayout = (props: Record<string, unknown>) => layout({ ...props, size: undefined })

// --- Styled root -------------------------------------------------------------

const ButtonRoot = styled('button', {
  name: 'Button',
  label: 'Button',
  shouldForwardProp,
  // Styled-system parsers run after theme styleOverrides/variants, so
  // per-instance props (m, width, fontWeight, ...) always beat the theme.
  systemProps: [space, safeLayout, typography, border],
})(baseStyles, sizeVariants, variantStyles, shapeVariants, fullWidthStyles, focusVisibleStyles)

// --- Public component --------------------------------------------------------

export const Button = defineComponent<
  ButtonProps,
  Record<never, never>,
  string,
  SlotsType<ButtonSlots>
>(
  (props, { attrs, slots }) => {
    const theme = useTheme()
    const defaults = useDefaultProps('Button')
    return () => {
      const {
        slotProps,
        style,
        href,
        target,
        rel,
        variant,
        color,
        size,
        shape,
        gap,
        fontWeight,
        letterSpacing,
        fullWidth,
        disabled,
        loading = false,
        loadingPosition = 'center',
      } = props
      // Resolution: explicit prop, then theme.components.Button.defaultProps, then theme.defaults.*,
      // then the literal fallback.
      const dp = defaults.value
      const { value } = theme
      const indicator = slots.loadingIndicator?.() ?? h(Spinner)
      const isCenter = loading && loadingPosition === 'center'
      const start = loading && loadingPosition === 'start' ? () => indicator : slots.startIcon
      const end = loading && loadingPosition === 'end' ? () => indicator : slots.endIcon
      const icon = (content: Slot | undefined) =>
        content && h(ButtonIcon, mergeOverrides(slotProps?.icon), content)

      return h(
        ButtonRoot,
        {
          as: href == null ? undefined : 'a',
          href,
          target,
          rel: getAnchorRel(target, rel),
          variant: variant ?? dp.variant ?? themeDefault(value, 'buttonVariant', 'contained'),
          color: color ?? dp.color ?? themeDefault(value, 'color', 'primary'),
          size: size ?? dp.size ?? themeDefault(value, 'size', 'md'),
          shape: shape ?? dp.shape ?? 'square',
          gap: gap ?? 1,
          fontWeight: fontWeight ?? 'bold',
          letterSpacing: letterSpacing ?? 'tight',
          fullWidth: fullWidth ?? false,
          disabled: (disabled ?? false) || loading,
          'aria-busy': loading || undefined,
          ...rootProps({ slotProps, style }, attrs),
        },
        () =>
          [
            icon(start),
            h(ButtonLabel, { invisible: isCenter, ...mergeOverrides(slotProps?.label) }, () =>
              slots.default?.()
            ),
            isCenter && h(LoadingCenter, mergeOverrides(slotProps?.loader), () => indicator),
            icon(end),
          ].filter(Boolean)
      )
    }
  },
  {
    name: 'Button',
    inheritAttrs: false,
    props: {
      ...declare(
        'variant',
        'color',
        'size',
        'shape',
        'gap',
        'fontWeight',
        'letterSpacing',
        'loadingPosition',
        'href',
        'target',
        'rel',
        'slotProps',
        'style'
      ),
      fullWidth: flag,
      disabled: flag,
      loading: flag,
    },
    slots: {},
  }
)
