import type {
  ThemeBackground,
  ThemeRadii,
  ThemeText,
  ThemeColor,
  ThemeSize,
} from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'
import type { TabValue } from './Tabs'

export type { TabValue } from './Tabs'

/** Where `icon` sits around a tab's label. */
export type TabIconPosition = 'start' | 'end' | 'top' | 'bottom'

/**
 * Tab's own props. Each platform adds the label and the icon (nodes, or slots), the rows of its menu
 * (`contextMenuItems`, the platform's `MenuItemData`), `as`, its `onClick` (Vue: the `click` emit),
 * `className`, `style` and `slotProps`.
 */
export interface TabOwnProps {
  /** What the tab is chosen as. Default: its position among the tabs. */
  value?: TabValue
  /** Where `icon` sits around the label. Default: `'top'`. */
  iconPosition?: TabIconPosition
  /**
   * The tab's ground while it isn't selected - resolves against `theme.background`. Selected, it
   * takes its `Tabs`' `selectedBg`.
   */
  bg?: keyof Theme['background']
  /**
   * The tab's corner radius - resolves against `theme.radii`. In the enclosed look it rounds the
   * corners away from the divider; elsewhere, all four. Default: `'sm'` boxed or enclosed, none
   * otherwise.
   */
  borderRadius?: keyof Theme['radii']
  /** The tab's accent - its selected label, outline and indicator - resolves to `theme.palette[color]`. Default: its `Tabs`'. */
  color?: keyof Theme['palette']
  /** The label's color - resolves against `theme.text`. Default: its `Tabs`'. */
  textColor?: keyof Theme['text']
  /** Density token - resolves against `theme.sizes`. Default: its `Tabs`'. */
  size?: keyof Theme['sizes']
  /** The tab's ground while it is selected - resolves against `theme.background`. Default: its `Tabs`' `selectedBg`. */
  selectedBg?: keyof Theme['background']
  /** The label may take two lines rather than one. Default: `false`. */
  isWrapped?: boolean
  /** The tab can't be chosen, and the arrow keys pass it. Default: `false`. */
  disabled?: boolean
  /** A link, for a navigation of pages. */
  href?: string
  /** Hover text. */
  title?: string
  /** Makes the tab closable: its close button's tooltip (`Close Button`). The button is the pointer's - a tablist owns tabs alone, so it is hidden from assistive technology - and Delete closes the focused tab. `Tabs`' `onTabClose` hears either. */
  closeLabel?: string
  /** The tooltip of the button that opens the tab's menu (`contextMenuItems`), and the menu's name (`Tab actions`). */
  contextMenuLabel?: string
}

/** The defaults a theme may set for every `Tab`. */
export interface TabOwnerState {
  isWrapped?: boolean
  bg?: keyof ThemeBackground
  borderRadius?: keyof ThemeRadii
  color?: ThemeColor
  textColor?: keyof ThemeText
  size?: ThemeSize
  selectedBg?: keyof ThemeBackground
}

/** The slots of Tab a theme can style with `styleOverrides`. */
export type TabSlot = 'root' | 'label' | 'icon' | 'contextMenuButton' | 'close'

/** What `theme.components.Tab` takes. */
export type TabThemeConfig = ComponentConfig<TabOwnerState, TabSlot>
