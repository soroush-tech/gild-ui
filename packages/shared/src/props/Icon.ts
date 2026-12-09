import type { LayoutProps, SpaceProps } from '@soroush.tech/styled-system'
import type { ThemeIconSizes } from '@gild-ui/core/theme'
import type { ComponentConfig } from '../theme/themes'
import type { IconName } from '../icons/icons'
import type { TextColorToken } from './Typography'

export type { IconName }

/** The sizes of an icon: one of the theme's icon sizes, or any CSS length (a number is pixels). */
export type IconSize = keyof ThemeIconSizes | (string & {}) | number

/** Icon's own props. Each platform adds the attributes of its element and `style`. */
export interface IconOwnProps extends LayoutProps, SpaceProps {
  /** Registry key of the icon to render. */
  name: IconName
  /** Resolves against theme.text - applied as `color`, which the SVG inherits via `currentColor`. */
  color?: TextColorToken
  /**
   * Sets both width and height (icons are square): one of the theme's icon sizes (`'sm'`, `'md'`,
   * `'lg'`), or any CSS length. Default: the theme's `iconSize`, else `'lg'`.
   */
  size?: IconSize
}

/** The resolved props Icon's styled elements receive - what `ownerState` exposes. */
export type IconOwnerState = Record<string, unknown>

/** The slots of Icon a theme can style with `styleOverrides`. */
export type IconSlot = 'root'

/** What `theme.components.Icon` takes. */
export type IconThemeConfig = ComponentConfig<IconOwnerState, IconSlot>
