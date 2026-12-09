import type { SharedStyleFunction, StyleTheme } from '../../engine/styleEngine'

/** What the styles of the details read. */
export interface AccordionDetailsStyleProps {
  hasGutters: boolean
}

/** The padded body of an Accordion's region: its sides only with the gutters. */
export const accordionDetailsStyles: SharedStyleFunction<
  StyleTheme,
  AccordionDetailsStyleProps
> = ({ theme, hasGutters }) => ({
  paddingTop: theme.space[1],
  paddingBottom: theme.space[2],
  paddingLeft: hasGutters ? theme.space[2] : 0,
  paddingRight: hasGutters ? theme.space[2] : 0,
})
