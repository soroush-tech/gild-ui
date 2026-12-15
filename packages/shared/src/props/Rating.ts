import type { SpaceProps } from '@soroush.tech/styled-system'
import type { ThemeColor, ThemeSize } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'

/**
 * Rating's own props. Each platform adds its change listeners, the filled and empty items it draws,
 * `className`, `style` and `slotProps`.
 */
export interface RatingOwnProps extends SpaceProps {
  /** The rating - `null` for none. Controlled with `onChange`. */
  value?: number | null
  /** The rating at first, when uncontrolled. */
  defaultValue?: number | null
  /** How many items. Default: `5`. */
  max?: number
  /** The least step - `0.5` for halves. Default: `1`. */
  precision?: number
  /** Only the chosen item is filled, not every one up to it. Default: `false`. */
  highlightSelectedOnly?: boolean
  /** The accessible name of an item (and of a read-only rating). Default: its number. */
  getLabelText?: (value: number) => string
  /** Names the "no rating" radio, which clears the rating from the keys - none is drawn without it. */
  emptyLabelText?: string
  /** A display: `role="img"` named by `getLabelText`, not focusable. Default: `false`. */
  readOnly?: boolean
  /** Resolves against `theme.sizes`. Default: its `FormControl`'s, else `'md'`. */
  size?: keyof Theme['sizes']
  /** The filled items' color - resolves to `theme.palette`. Default: its `FormControl`'s, else `'warning'`. */
  color?: keyof Theme['palette']
  disabled?: boolean
  required?: boolean
  /** The empty items take the error color. */
  error?: boolean
  /** Prefixes the radios' names, and submits the rating in a form. Default: generated. */
  name?: string
  /** On the rating's group, which a `FormLabel` names it by. Default: its `FormControl`'s. */
  id?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'data-testid'?: string
}

/** The defaults a theme may set for every `Rating`. */
export interface RatingOwnerState {
  max?: number
  precision?: number
  highlightSelectedOnly?: boolean
  size?: ThemeSize
  color?: ThemeColor
}

/** The slots of Rating a theme can style with `styleOverrides`. */
export type RatingSlot = 'root' | 'item' | 'icon' | 'decimal' | 'input' | 'text' | 'emptyLabel'

/** What `theme.components.Rating` takes. */
export type RatingThemeConfig = ComponentConfig<RatingOwnerState, RatingSlot>
