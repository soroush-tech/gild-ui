import type { BadgeMarkStyleProps } from '@gild-ui/shared/styles/Badge'
import type { SharedStyleFunction, SharedStyleObject, StyleTheme } from '../engine/styleEngine'

type MarkProps = Omit<BadgeMarkStyleProps, 'theme'>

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
    // A row, whose badge a phone lays out absolute, as wide as its count: the layout engine (Yoga)
    // keeps a child of a point of no size no wider than it, in its flow or absolute in a column, and so
    // cropped the count to the badge's least width.
    flexDirection: 'row',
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
        paddingLeft: theme.space[1],
        paddingRight: theme.space[1],
      }),
  // A phone's is absolute, centred on the point by its row, and as wide as its count; a count is at
  // least as tall as the web's pill, and taller for a text that is (a larger text size).
  native: { position: 'absolute', ...(variant !== 'dot' && { minHeight: 20 }) },
  web: {
    ...(variant !== 'dot' && { height: 20 }),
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

/**
 * The count in the badge's weight; on a phone also in its contrast colour and size, which the web's
 * inherits from the mark.
 */
export const badgeCountStyles: SharedStyleFunction<StyleTheme, Pick<MarkProps, 'color'>> = ({
  theme,
  color,
}) => ({
  fontWeight: theme.fontWeights.medium,
  native: {
    color: theme.palette[color].contrastText,
    fontSize: theme.fontSizes[0],
    // Android's padding of the font above and below would push the count off the pill's middle.
    includeFontPadding: false,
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
