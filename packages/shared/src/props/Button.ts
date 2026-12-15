import type {
  SpaceProps,
  LayoutProps,
  BorderProps,
  TypographyProps,
} from '@soroush.tech/styled-system'
import type { ThemeColor, ThemeSize, VariantOf, ButtonVariants } from '@gild-ui/core/theme'
import type { Theme, ComponentConfig } from '../theme/themes'

/** The corner shapes of a control or a surface. */
type ShapeKey = 'square' | 'rounded' | 'pill'

/** The resolved props Button's styled roots receive - what `ownerState` exposes. */
export interface ButtonOwnerState {
  variant?: ButtonVariant
  color?: ThemeColor
  size?: ThemeSize
  shape?: ShapeKey
  fullWidth?: boolean
  disabled?: boolean
}

/** Button's looks: the built-in ones, those added through `ButtonVariants`, and those a registered theme defines. */
export type ButtonVariant = keyof ButtonVariants | VariantOf<'Button'>

/** The slots of Button a theme can style with `styleOverrides`. */
export type ButtonSlot = 'root' | 'label' | 'icon' | 'loader'

/** What `theme.components.Button` takes. */
export type ButtonThemeConfig = ComponentConfig<ButtonOwnerState, ButtonSlot>

/** Augmentable via the `ButtonVariants` interface, or defined by a registered theme - style new values through `theme.components.Button.variants`. */
export type ButtonColor = ThemeColor
export type ButtonSize = keyof Theme['sizes']
export type ButtonShape = 'square' | 'rounded' | 'pill'
export type ButtonLoadingPosition = 'start' | 'end' | 'center'
/** Valid values for the gap prop - resolves against theme.space. Default: `1` (8px). */
export type GapToken = keyof Theme['space']

/** Button's own props. Each platform adds the attributes of its element, its icons and loading indicator, `style` and `slotProps`. */
export interface ButtonOwnProps extends SpaceProps, LayoutProps, BorderProps, TypographyProps {
  /** Visual style - filled, stroked, or ghost. Default: `'contained'`, overridable via `theme.defaults.buttonVariant`. */
  variant?: ButtonVariant
  /** Color palette - maps to `theme.palette[color]`. Default: `'primary'`, overridable via `theme.defaults.color`. */
  color?: ButtonColor
  /** Size token - controls padding and font size. Default: `'md'`, overridable via `theme.defaults.size`. */
  size?: ButtonSize
  /** Gap between icon and label - resolves against theme.space. Default: `1` (8px). */
  gap?: GapToken
  /** Stretch button to full container width. */
  fullWidth?: boolean
  /** Shows loading indicator and disables the button. */
  loading?: boolean
  /**
   * Corner shape - sets the default `borderRadius`.
   * `"square"` → 0 · `"rounded"` → `theme.radii.md` (default) · `"pill"` → 9999px
   * The `borderRadius` prop always overrides this.
   */
  shape?: ButtonShape
  /** Where the loading indicator appears. Default: `"center"`. */
  loadingPosition?: ButtonLoadingPosition
  /** The URL to link to when the button is clicked. If defined, an `a` element will be used as the root node. */
  href?: string
  /** Anchor `target` - only meaningful when `href` is set. */
  target?: string
  /** Anchor `rel` - only meaningful when `href` is set. */
  rel?: string
}
