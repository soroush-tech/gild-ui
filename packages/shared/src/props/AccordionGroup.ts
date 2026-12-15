import type { SpaceProps } from '@soroush.tech/styled-system'
import type { ComponentConfig } from '../theme/themes'

export type AccordionGroupVariant = 'separated' | 'attached'

/** AccordionGroup's own props. Each platform adds the accordions, `className`, `style` and `data-testid`. */
export interface AccordionGroupOwnProps extends SpaceProps {
  /** Opening one closes the others. Default: `false`. */
  isExclusive?: boolean
  /** `'separated'` keeps a gap between them; `'attached'` joins them into one block: no gap, one border at each joint, only the outer corners round. Default: `'separated'`. */
  variant?: AccordionGroupVariant
}

/** The defaults a theme may set for every `AccordionGroup`. */
export interface AccordionGroupOwnerState {
  isExclusive?: boolean
  variant?: 'separated' | 'attached'
}

/** The slots of AccordionGroup a theme can style with `styleOverrides`. */
export type AccordionGroupSlot = 'root'

/** What `theme.components.AccordionGroup` takes. */
export type AccordionGroupThemeConfig = ComponentConfig<
  AccordionGroupOwnerState,
  AccordionGroupSlot
>
