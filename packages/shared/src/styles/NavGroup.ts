import { alpha } from '@umber-style/core'
import { get } from '@soroush.tech/styled-system'
import type { StyleTheme } from '../theme/themes'

/** The name of a group that does not fold: a heading over its links. */
export const navGroupHeadingStyles = ({ theme }: { theme: StyleTheme }) => ({
  margin: 0,
  padding: `${theme.space[1]} ${theme.space[2]}`,
})

/**
 * The name of a group that folds: a row, with an arrow that turns as it opens. The browser's own
 * marker is dropped for it. The arrow is drawn with the borders it has, so its sides stay where they
 * are in a mirrored app: `pin` is the engine's `keep()`, which a right-to-left plugin leaves as it is.
 */
export const navGroupSummaryStyles =
  (pin: <T extends string | number>(value: T) => T = (value) => value) =>
  ({ theme }: { theme: StyleTheme }) => {
    const main = theme.palette.primary.main
    return {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: `${theme.space[1]} ${theme.space[2]}`,
      borderRadius: '1.5rem',
      cursor: 'pointer',
      listStyle: 'none',
      color: get(theme, 'text.initial'),
      '&::-webkit-details-marker': { display: 'none' },
      '&:hover': { backgroundColor: alpha(main, 0.1) },
      '&:focus-visible': { outline: `2px solid ${main}`, outlineOffset: -2 },
      '&::after': {
        content: '""',
        width: '0.5rem',
        height: '0.5rem',
        marginRight: pin(theme.space[0.5]),
        borderRight: pin('2px solid currentColor'),
        borderBottom: '2px solid currentColor',
        transform: pin('rotate(45deg) translate(-2px, -2px)'),
      },
      'details[open] > &::after': { transform: pin('rotate(-135deg) translate(-2px, -2px)') },
    }
  }

/** The list of links: a column, a `theme.space[0.25]` apart, with no marker. */
export const navGroupListStyles = ({ theme }: { theme: StyleTheme }) => ({
  margin: 0,
  padding: 0,
  listStyle: 'none',
  display: 'flex',
  flexDirection: 'column' as const,
  gap: theme.space[0.25],
})
