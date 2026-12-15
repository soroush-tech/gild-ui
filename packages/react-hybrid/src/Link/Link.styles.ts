import { themeDefault } from '@gild-ui/core/theme'
import type { LinkUnderline } from '@gild-ui/shared/props/Link'
import type { SharedStyleFunction, SharedStyleObject, StyleTheme } from '../engine/styleEngine'

/** What the styles of Link read. */
export interface LinkStyleProps {
  underline?: LinkUnderline
}

type LinkStyle = SharedStyleFunction<StyleTheme, LinkStyleProps>

/**
 * `hover` on the web: no line at rest, and one drawn in from the start while the pointer is over it.
 * A phone's text has no hover, so it draws none, as `none`.
 */
const underlineOnHover: SharedStyleObject = {
  textDecorationLine: 'none',
  web: {
    position: 'relative',
    '&::after': {
      content: '""',
      position: 'absolute',
      bottom: 0,
      left: 0,
      width: '100%',
      height: '1px',
      backgroundColor: 'currentColor',
      transform: 'scaleX(0)',
      transformOrigin: 'right',
      transitionProperty: 'transform',
      transitionDuration: '0.2s',
      transitionTimingFunction: 'ease',
    },
    '&:hover::after': { transform: 'scaleX(1)', transformOrigin: 'left' },
  },
}

/** The line under the text: always, never, or drawn in on hover. */
const linkUnderline: LinkStyle = ({ underline = 'always' }) => {
  if (underline === 'hover') return underlineOnHover
  return { textDecorationLine: underline === 'always' ? 'underline' : 'none' }
}

/**
 * The colour while the pointer is over it, and the keyboard's focus ring, in the theme's colour: the
 * web's alone, as a phone's text is neither hovered nor focused.
 */
const linkInteraction: LinkStyle = ({ theme }) => {
  const color = theme.palette[themeDefault(theme, 'color', 'primary')].main
  return {
    web: {
      '&:hover': { color },
      '&:focus-visible': {
        outlineWidth: 2,
        outlineStyle: 'solid',
        outlineColor: color,
        outlineOffset: 4,
        borderRadius: theme.radii.sm,
      },
    },
  }
}

/** The styles of the root, in the order they are written. */
export const linkStyles = [linkUnderline, linkInteraction] as const
