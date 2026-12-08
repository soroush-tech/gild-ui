import type { ThemeText, ThemeColor } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'

/** Which way a scroll button scrolls a row of tabs: towards its start, or its end. */
export type TabScrollDirection = 'start' | 'end'

/**
 * TabScrollButton's own props. Each platform adds what it shows (`children`, the default slot), its
 * `onClick` (Vue: the `click` emit), `className` and `style`.
 */
export interface TabScrollButtonOwnProps {
  /** Which way it scrolls the row: towards its start, or its end. */
  direction: TabScrollDirection
  /** The row's orientation. Default: its `Tabs`', else `'horizontal'`. */
  orientation?: 'horizontal' | 'vertical'
  /** There is nowhere further to scroll this way - kept, but off. */
  disabled?: boolean
  /** There is nowhere further to scroll this way - hidden, keeping its room. */
  isHidden?: boolean
  /** Its stretch of an enclosed row's divider - resolves to `theme.palette`. Default: the row's line, the selected tab's color. */
  color?: keyof Theme['palette']
  /** The chevron's color - resolves against `theme.text`. Default: its `Tabs`' `textColor`, else `'primary'`. */
  textColor?: keyof Theme['text']
}

/** The defaults a theme may set for every `TabScrollButton`. */
export interface TabScrollButtonOwnerState {
  color?: ThemeColor
  textColor?: keyof ThemeText
}

/** The slots of TabScrollButton a theme can style with `styleOverrides`. */
export type TabScrollButtonSlot = 'root'

/** What `theme.components.TabScrollButton` takes. */
export type TabScrollButtonThemeConfig = ComponentConfig<
  TabScrollButtonOwnerState,
  TabScrollButtonSlot
>
