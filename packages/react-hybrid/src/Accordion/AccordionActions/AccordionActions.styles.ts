import type { SharedStyleFunction, StyleTheme } from '../../engine/styleEngine'

/** What the styles of the actions read. */
export interface AccordionActionsStyleProps {
  hasGutters: boolean
}

/** The foot of an Accordion's region: its buttons at the end of a row, its sides padded only with the gutters. */
export const accordionActionsStyles: SharedStyleFunction<
  StyleTheme,
  AccordionActionsStyleProps
> = ({ theme, hasGutters }) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: theme.space[1],
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
  paddingLeft: hasGutters ? theme.space[2] : 0,
  paddingRight: hasGutters ? theme.space[2] : 0,
})
