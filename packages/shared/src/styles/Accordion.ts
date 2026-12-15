import { createShouldForwardProp, props } from './shouldForwardProp'
import { get } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { getSurfaceRadius } from '@gild-ui/core/utils'
import type { AccordionOwnProps } from '../props/Accordion'
import type { StyleTheme } from '../theme/themes'

/** The ids of an accordion's two parts, from its base: the summary names the region it controls. */
export const getSummaryId = (baseId: string) => `${baseId}-summary`
export const getRegionId = (baseId: string) => `${baseId}-region`

export const accordionShouldForwardProp = createShouldForwardProp([
  ...props,
  'borderRadius',
  'bg',
  'textColor',
])

/** What the style of the root reads. */
export type AccordionStyleProps = Pick<AccordionOwnProps, 'borderRadius' | 'bg' | 'textColor'> & {
  theme: StyleTheme
}

/** The surface of an Accordion: its background, its text, a thin border and its corners. */
export const accordionRootStyles = ({ theme, borderRadius, bg, textColor }: AccordionStyleProps) =>
  ({
    overflow: 'hidden',
    backgroundColor: get(theme, `background.${bg ?? themeDefault(theme, 'surfaceBg', 'paper')}`),
    color: get(theme, `text.${textColor ?? themeDefault(theme, 'textColor', 'initial')}`),
    border: `${theme.borderWidths.thin} solid ${get(theme, 'border.default')}`,
    borderRadius: getSurfaceRadius(theme, borderRadius),
  }) as const
