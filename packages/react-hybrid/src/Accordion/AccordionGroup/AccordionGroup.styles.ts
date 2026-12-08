import type { AccordionGroupVariant } from '@gild-ui/shared/props/AccordionGroup'
import type { SharedStyleFunction, StyleTheme } from '../../engine/styleEngine'

/** What the styles of the group read. */
export interface AccordionGroupStyleProps {
  variant: AccordionGroupVariant
}

/**
 * A column of accordions: a gap between them, or, attached, none, each accordion drawing its joints
 * from where it sits (`AccordionJointContext`).
 */
export const accordionGroupStyles: SharedStyleFunction<StyleTheme, AccordionGroupStyleProps> = ({
  theme,
  variant,
}) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: variant === 'attached' ? 0 : theme.space[1],
})
