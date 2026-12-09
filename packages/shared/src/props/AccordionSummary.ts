import type { ComponentConfig } from '../theme/themes'

export type AccordionHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

/** AccordionSummary's own props. Each platform adds what it says, the icon, `className`, `style`, `slotProps` and `data-testid`. */
export interface AccordionSummaryOwnProps {
  /** The level of the heading the button sits in. Default: `3`. */
  headingLevel?: AccordionHeadingLevel
}

/** The defaults a theme may set for every `AccordionSummary`. */
export interface AccordionSummaryOwnerState {
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
}

/** The slots of AccordionSummary a theme can style with `styleOverrides`. */
export type AccordionSummarySlot = 'root' | 'button' | 'content' | 'icon'

/** What `theme.components.AccordionSummary` takes. */
export type AccordionSummaryThemeConfig = ComponentConfig<
  AccordionSummaryOwnerState,
  AccordionSummarySlot
>
