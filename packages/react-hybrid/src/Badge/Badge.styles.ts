import type { BadgeMarkStyleProps } from '@gild-ui/shared/styles/Badge'
import type {
  SharedProperties,
  SharedStyleFunction,
  SharedStyleObject,
  SharedStyleValue,
  StyleTheme,
} from '../engine/styleEngine'

type MarkProps = Omit<BadgeMarkStyleProps, 'theme'>

/** A weight both platforms draw: a phone types it as the nine steps, which a theme's weights are. */
type FontWeight = Exclude<SharedProperties['fontWeight'], SharedStyleValue | undefined>

/** The root: a box the size of what it sits over, which the badge is placed against. */
export const badgeRootStyles: SharedStyleObject = {
  position: 'relative',
  flexDirection: 'row',
  flexShrink: 0,
  web: { display: 'inline-flex', verticalAlign: 'middle' },
  native: { alignSelf: 'flex-start' },
}

/**
 * The corner the badge is centred on: a point of no size, on the curve of a circle, at the start or the
 * end of the line, which mirrors right to left on both platforms. Neither touch nor pointer stops on it.
 */
export const badgeAnchorStyles: SharedStyleFunction<
  StyleTheme,
  Pick<MarkProps, 'anchorOrigin' | 'overlap'>
> = ({ anchorOrigin: { vertical, horizontal }, overlap }) => {
  const offset = overlap === 'circular' ? '14%' : 0
  return {
    position: 'absolute',
    [vertical]: offset,
    ...(horizontal === 'end' ? { insetInlineEnd: offset } : { insetInlineStart: offset }),
    width: 0,
    height: 0,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
    web: { display: 'flex' },
  }
}

/**
 * The badge: a pill of the colour, or a dot. Its text is drawn in its colours and font on the web, where
 * the count inherits them; a phone's text inherits nothing from a view, so the count has its own.
 */
export const badgeMarkStyles: SharedStyleFunction<
  StyleTheme,
  Pick<MarkProps, 'variant' | 'color'>
> = ({ theme, variant, color }) => ({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: theme.palette[color].main,
  borderRadius: 9999,
  ...(variant === 'dot'
    ? { width: 8, height: 8, minWidth: 8 }
    : {
        minWidth: 20,
        height: 20,
        paddingLeft: theme.space[1],
        paddingRight: theme.space[1],
      }),
  web: {
    boxSizing: 'border-box',
    display: 'inline-flex',
    fontFamily: theme.fonts.body,
    fontSize: theme.fontSizes[0],
    fontWeight: theme.fontWeights.medium,
    lineHeight: 1,
    whiteSpace: 'nowrap',
    color: theme.palette[color].contrastText,
  },
})

/** The count on a phone, in the contrast colour of the badge and its font; the web's inherits them. */
export const badgeCountStyles: SharedStyleFunction<StyleTheme, Pick<MarkProps, 'color'>> = ({
  theme,
  color,
}) => ({
  native: {
    color: theme.palette[color].contrastText,
    fontSize: theme.fontSizes[0],
    fontWeight: theme.fontWeights.medium as FontWeight,
  },
})

/** The label: heard by a screen reader, not seen. */
export const badgeLabelStyles: SharedStyleObject = {
  position: 'absolute',
  width: 1,
  height: 1,
  marginTop: -1,
  marginRight: -1,
  marginBottom: -1,
  marginLeft: -1,
  overflow: 'hidden',
  web: { padding: 0, border: 0, clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' },
}
