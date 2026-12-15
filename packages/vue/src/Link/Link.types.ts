import type { AnchorHTMLAttributes } from 'vue'
import type { LinkOwnProps } from '@gild-ui/shared/props/Link'
import type { TypographyProps, TypographySlots } from '../Typography/Typography.types'
import type { Tag } from '../props'

export type {
  LinkOwnerState,
  LinkSlot,
  LinkThemeConfig,
  LinkUnderline,
} from '@gild-ui/shared/props/Link'

/**
 * The props of `Link`: its own props, those of `Typography` and the attributes and listeners of an
 * anchor in Vue's form, and `as`, the element it renders: `'a'` by default, or a router's link
 * component.
 */
export type LinkProps = LinkOwnProps &
  Omit<TypographyProps, 'as'> &
  Omit<AnchorHTMLAttributes, keyof TypographyProps> & {
    /** The element to render: `'a'` by default, or a router's link component (`RouterLink`). */
    as?: Tag
  }

/** The slots of the `Link` component: the content. */
export type LinkSlots = TypographySlots
