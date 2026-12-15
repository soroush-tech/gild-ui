import { alpha } from '@umber-style/core'
import { get } from '@soroush.tech/styled-system'
import { createShouldForwardProp } from './shouldForwardProp'
import type { NavTreeColor } from '../props/NavTree'
import type { StyleTheme } from '../theme/themes'

/** The root keeps `isCurrent` and `accent` to its styles. */
export const navLinkShouldForwardProp = createShouldForwardProp(['isCurrent', 'accent'])

/** What the root's styles read. */
export interface NavLinkRootStyleProps {
  theme: StyleTheme
  isCurrent: boolean
  /** The palette color of the pill: the link's `color`, or its tree's. */
  accent: NavTreeColor
}

/** The root: a rounded row, the current page filled with the color's tone; a hover is a wash of it. */
export const navLinkRootStyles = ({ theme, isCurrent, accent }: NavLinkRootStyleProps) => {
  const { main } = theme.palette[accent]
  return {
    display: 'flex',
    alignItems: 'center',
    gap: theme.space[1],
    padding: `${theme.space[1]} ${theme.space[2]}`,
    borderRadius: '1.5rem',
    color: get(theme, 'text.initial'),
    textDecoration: 'none',
    fontWeight: isCurrent ? 600 : 400,
    backgroundColor: isCurrent ? alpha(main, 0.28) : 'transparent',
    '&:hover': { backgroundColor: alpha(main, isCurrent ? 0.28 : 0.1) },
    '&:focus-visible': { outline: `2px solid ${main}`, outlineOffset: -2 },
  }
}

/** The name: it takes the room of the row. */
export const navLinkLabelStyles = { flex: '1 1 auto', minWidth: 0 }

/** The note beside the name: small, in the secondary text color. */
export const navLinkNoteStyles = ({ theme }: { theme: StyleTheme }) => ({
  flexShrink: 0,
  fontSize: theme.fontSizes[0],
  color: get(theme, 'text.secondary'),
})
