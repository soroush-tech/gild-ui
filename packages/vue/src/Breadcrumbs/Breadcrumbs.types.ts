import type {
  BreadcrumbsOwnerState as SharedOwnerState,
  BreadcrumbsOwnProps,
  BreadcrumbsSlot,
  BreadcrumbsThemeConfig as SharedThemeConfig,
} from '@gild-ui/shared/props/Breadcrumbs'
import type { TypographyProps } from '../Typography/Typography.types'
import type { SlotProps } from '../overrides'
import type { Slot } from '../props'

export type { BreadcrumbsSlot } from '@gild-ui/shared/props/Breadcrumbs'

/**
 * The defaults a theme may set for every `Breadcrumbs`: its `separator` is text, the default of the
 * `separator` prop (any other content is the `separator` slot, which a theme does not give).
 */
export type BreadcrumbsOwnerState = SharedOwnerState<string>

/** What `theme.components.Breadcrumbs` takes. */
export type BreadcrumbsThemeConfig = SharedThemeConfig<string>

/**
 * The props of `Breadcrumbs`: Typography's but `variant` (the trail's is `typography`), its own, and a
 * `separator` of text. The crumbs are the default slot; a separator of any other content and the icon
 * of the button are slots.
 */
export type BreadcrumbsProps = Omit<TypographyProps, 'variant'> &
  BreadcrumbsOwnProps & {
    /** Between two crumbs, as text; the `separator` slot takes any other content. Default: `'/'`. */
    separator?: string
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. `root` is merged before `style` and `class`. */
    slotProps?: SlotProps<BreadcrumbsSlot>
    'data-testid'?: string
  }

/** The slots of the `Breadcrumbs` component: the crumbs, the separator and the icon of the button. */
export interface BreadcrumbsSlots {
  default?: Slot
  separator?: Slot
  collapsedIcon?: Slot
}
