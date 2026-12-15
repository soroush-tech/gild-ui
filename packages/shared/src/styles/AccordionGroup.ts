import { createShouldForwardProp, props } from './shouldForwardProp'
import type { AccordionGroupVariant } from '../props/AccordionGroup'
import type { StyleTheme } from '../theme/themes'

export const accordionGroupShouldForwardProp = createShouldForwardProp([...props, 'variant'])

/** A column of accordions: a gap between them, or, attached, one block with one border at each joint. */
export const accordionGroupStyles = ({
  theme,
  variant,
}: {
  theme: StyleTheme
  variant: AccordionGroupVariant
}) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: variant === 'attached' ? 0 : theme.space[1],
  ...(variant === 'attached' && {
    // The joint is one border: each accordion after the first gives up its top one, and the corners
    // that meet are square.
    '& > *:not(:first-of-type)': {
      borderTopWidth: 0,
      borderTopLeftRadius: 0,
      borderTopRightRadius: 0,
    },
    '& > *:not(:last-of-type)': { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  }),
})

/** The summaries the keys move between: the ones that are on. */
export const ACCORDION_SUMMARIES = 'button[data-accordion-summary]:not(:disabled)'

/** The keys that move between the summaries of a group. */
export const ACCORDION_KEYS: ReadonlySet<string> = new Set(['ArrowDown', 'ArrowUp', 'Home', 'End'])

/** The summary a key goes to from the one at `from`: round the ends for the arrows. */
export const getAccordionTarget = <T>(summaries: readonly T[], from: number, key: string): T => {
  if (key === 'Home') return summaries[0]
  if (key === 'End') return summaries.at(-1)!
  const step = key === 'ArrowDown' ? 1 : -1
  return summaries[(from + step + summaries.length) % summaries.length]
}
