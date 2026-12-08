import type { ComponentConfig, Theme } from '../theme/themes'
import type { TabValue } from './Tabs'

export type { TabValue } from './Tabs'

/**
 * TabPanel's own props. Each platform adds the content (`children`, the default slot), `className`,
 * `style` and the space props.
 */
export interface TabPanelOwnProps {
  /** The value of the tab this panel belongs to. */
  value: TabValue
  /** Keep the content mounted while the panel is hidden. Default: `false`. */
  shouldKeepMounted?: boolean
  /** The panel's ground - resolves against `theme.background`. Match its tab's `selectedBg`. */
  bg?: keyof Theme['background']
  /** The panel's corner radius - resolves against `theme.radii`. */
  borderRadius?: keyof Theme['radii']
}

/** The defaults a theme may set for every `TabPanel`. */
export interface TabPanelOwnerState {
  shouldKeepMounted?: boolean
}

/** The slots of TabPanel a theme can style with `styleOverrides`. */
export type TabPanelSlot = 'root'

/** What `theme.components.TabPanel` takes. */
export type TabPanelThemeConfig = ComponentConfig<TabPanelOwnerState, TabPanelSlot>
