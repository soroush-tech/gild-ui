import type { CSSProperties, HTMLAttributes } from 'vue'
import type { TypographyOwnProps } from '@gild-ui/shared/props/Typography'
import type { StyleOverride } from '../overrides'
import type { Slot, Tag } from '../props'

export type {
  BackgroundToken,
  TextColorToken,
  TypographyAlign,
  TypographyOwnerState,
  TypographySlot,
  TypographyThemeConfig,
  TypographyVariant,
} from '@gild-ui/shared/props/Typography'

/**
 * The props of `Typography`: its own props, the attributes and listeners of the element in Vue's form,
 * and `as`, a tag or a component.
 */
export type TypographyProps = TypographyOwnProps &
  Omit<Omit<HTMLAttributes, 'style'>, keyof TypographyOwnProps> & {
    /** Overrides the CSS of the element: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
    textTransform?: CSSProperties['textTransform']
    as?: Tag
  }

/** The slots of the `Typography` component: the content. */
export interface TypographySlots {
  default?: Slot
}
