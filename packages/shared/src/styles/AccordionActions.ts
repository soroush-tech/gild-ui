import { createShouldForwardProp } from './shouldForwardProp'
import type { StyleTheme } from '../theme/themes'

export const accordionActionsShouldForwardProp = createShouldForwardProp(['hasGutters'])

/** The foot of an Accordion's region: its buttons at the end of a row. */
export const accordionActionsStyles = ({
  theme,
  hasGutters,
}: {
  theme: StyleTheme
  hasGutters: boolean
}) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: theme.space[1],
  padding: `${theme.space[1]} ${hasGutters ? theme.space[2] : '0'}`,
})
