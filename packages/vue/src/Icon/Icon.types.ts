import type { SVGAttributes } from 'vue'
import type { IconOwnProps } from '@gild-ui/shared/props/Icon'
import type { StyleOverride } from '../overrides'

export type {
  IconName,
  IconOwnerState,
  IconSlot,
  IconThemeConfig,
} from '@gild-ui/shared/props/Icon'

/** The props of `Icon`: its own props, and the attributes and listeners of the `svg` in Vue's form. */
export type IconProps = IconOwnProps &
  Omit<SVGAttributes, keyof IconOwnProps | 'style'> & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
  }

/** The slots of the `Icon` component: none, the glyph is the icon's. */
export type IconSlots = Record<never, never>
