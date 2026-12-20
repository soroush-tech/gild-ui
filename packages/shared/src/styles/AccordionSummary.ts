import { transition } from '@umber-style/motion'
import { negate } from '@umber-style/core'
import { createShouldForwardProp } from './shouldForwardProp'
import { get } from '@soroush.tech/styled-system'
import type { StyleTheme } from '../theme/themes'

/** The heading the summary's button sits in: no margin and no type of its own. */
export const accordionSummaryHeadingStyles = { margin: 0, font: 'inherit' } as const

export const accordionSummaryButtonShouldForwardProp = createShouldForwardProp(['hasGutters'])

/** The button: the whole width, its content and its icon apart, a ring on keyboard focus. */
export const accordionSummaryButtonStyles = ({
  theme,
  hasGutters,
}: {
  theme: StyleTheme
  hasGutters: boolean
}) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.space[2],
  width: '100%',
  boxSizing: 'border-box',
  padding: `${theme.space[2]} ${hasGutters ? theme.space[2] : '0'}`,
  border: 0,
  background: 'none',
  color: 'inherit',
  font: 'inherit',
  textAlign: 'start',
  cursor: 'pointer',
  '&:disabled': { opacity: 0.5, cursor: 'not-allowed' },
  '&:focus-visible': {
    outline: `${theme.borderWidths.base} solid ${get(theme, 'palette.primary.main')}`,
    outlineOffset: negate(theme.borderWidths.base),
  },
})

/** What the summary says: the room left. */
export const accordionSummaryContentStyles = { flex: 1, minWidth: 0 } as const

export const accordionSummaryIconShouldForwardProp = createShouldForwardProp(['isExpanded'])

/** The icon: turned over while open, at once for a user who asked for less motion. */
export const accordionSummaryIconStyles = ({
  theme,
  isExpanded,
}: {
  theme: StyleTheme
  isExpanded: boolean
}) => ({
  display: 'inline-flex',
  flexShrink: 0,
  ...transition({ property: 'transform', duration: theme.transitions.duration.short }),
  transform: isExpanded ? 'rotate(180deg)' : 'none',
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
})
