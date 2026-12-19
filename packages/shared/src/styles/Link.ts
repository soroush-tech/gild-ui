import { transition } from '@umber-style/motion'
import { themeDefault } from '@gild-ui/core/theme'
import type { LinkUnderline } from '../props/Link'
import type { CSSObject, StyleTheme } from '../theme/themes'

/** Link's own prop stays off the element. */
export const linkShouldForwardProp = (prop: string) => prop !== 'underline'

/** The underline of each `underline` value; `hover` draws a line in from the left. */
export const linkUnderlineStyles: Record<LinkUnderline, CSSObject> = {
  always: { textDecoration: 'underline' },
  none: { textDecoration: 'none' },
  hover: {
    textDecoration: 'none',
    position: 'relative',
    '&::after': {
      content: '""',
      position: 'absolute',
      bottom: 0,
      left: 0,
      width: '100%',
      height: '1px',
      background: 'currentColor',
      transform: 'scaleX(0)',
      transformOrigin: 'right',
      ...transition({ property: 'transform', duration: 200, easing: 'ease' }),
    },
    '&:hover::after': {
      transform: 'scaleX(1)',
      transformOrigin: 'left',
    },
  },
}

const underlineStyles = ({ underline = 'always' }: { underline?: LinkUnderline }) =>
  linkUnderlineStyles[underline]

// The hover color and the keyboard-only focus ring, in the brand primary color.
const interactionStyles = ({ theme }: { theme: StyleTheme }) => ({
  '&:hover': { color: theme.palette[themeDefault(theme, 'color', 'primary')].main },
  '&:focus-visible': {
    outline: `2px solid ${theme.palette[themeDefault(theme, 'color', 'primary')].main}`,
    outlineOffset: '4px',
    borderRadius: theme.radii.sm,
  },
})

/** The styles of the root, in the order they are written. */
export const linkStyles = [underlineStyles, interactionStyles] as const
