import { createShouldForwardProp } from './shouldForwardProp'
import type { StyleTheme } from '../theme/themes'

export const accordionDetailsShouldForwardProp = createShouldForwardProp(['hasGutters'])

/** The padded body of an Accordion's region: its sides only with the gutters. */
export const accordionDetailsStyles = ({
  theme,
  hasGutters,
}: {
  theme: StyleTheme
  hasGutters: boolean
}) => ({
  padding: `${theme.space[1]} ${hasGutters ? theme.space[2] : '0'} ${theme.space[2]}`,
})
