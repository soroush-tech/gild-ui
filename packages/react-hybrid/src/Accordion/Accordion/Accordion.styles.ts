import { themeDefault } from '@gild-ui/core/theme'
import type { AccordionOwnProps } from '@gild-ui/shared/props/Accordion'
import type { SharedStyleFunction, StyleTheme } from '../../engine/styleEngine'
import type { AccordionJoint } from '../AccordionContext'

/** What the style of the root reads. */
export type AccordionStyleProps = Pick<AccordionOwnProps, 'borderRadius' | 'bg' | 'textColor'> & {
  joint: AccordionJoint | null
}

/**
 * The surface of an Accordion: its background, a thin border and its corners, its content cut off at
 * them; on the web its text colour, which its texts inherit (a phone's take it from the accordion's
 * `TextScope`). In an attached group, the joints: each after the first gives up its top border, and the
 * corners that meet are square.
 */
export const accordionRootStyles: SharedStyleFunction<StyleTheme, AccordionStyleProps> = ({
  theme,
  borderRadius,
  bg,
  textColor,
  joint,
}) => ({
  overflow: 'hidden',
  backgroundColor: theme.background[bg ?? themeDefault(theme, 'surfaceBg', 'paper')],
  borderWidth: theme.borderWidths.thin,
  borderStyle: 'solid',
  borderColor: theme.border.default,
  borderRadius: theme.radii[borderRadius ?? themeDefault(theme, 'surfaceRadius', 'sq')],
  ...(joint &&
    !joint.isFirst && { borderTopWidth: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0 }),
  ...(joint && !joint.isLast && { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }),
  web: { color: theme.text[textColor ?? themeDefault(theme, 'textColor', 'initial')] },
})
