import type { CardOwnProps, CardSlot } from '@gild-ui/shared/props/Card'
import type { IconProps } from '../Icon/Icon.types'
import type { PaperProps } from '../Paper/Paper.types'
import type { TypographyProps } from '../Typography/Typography.types'
import type { SlotProps } from '../overrides'
import type { Slot } from '../props'

export type {
  CardOwnerState,
  CardSlot,
  CardThemeConfig,
  CardVariant,
} from '@gild-ui/shared/props/Card'

/**
 * The props of `Card`: Paper's, its own, a `title` of text, and the props of its icon, title and
 * caption in Vue's form. A title of any other content is the `title` slot.
 */
export type CardProps = Omit<PaperProps, 'title'> &
  CardOwnProps & {
    /** The title, drawn as an overline; the `title` slot takes any other content, drawn as it is. */
    title?: string
    iconProps?: Omit<IconProps, 'name'>
    titleProps?: TypographyProps
    captionProps?: TypographyProps
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. The `root` is merged before `style` and `class`; `title`, `caption` and `icon` come after `titleProps`, `captionProps` and `iconProps`. */
    slotProps?: SlotProps<CardSlot>
  }

/** The slots of the `Card` component: the content, and a title drawn as it is. */
export interface CardSlots {
  default?: Slot
  title?: Slot
}
