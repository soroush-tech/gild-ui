import { accordionDetailsShouldForwardProp } from '@gild-ui/shared/styles/AccordionDetails'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../../platform/overrides'
import { styled } from '../../../../react/src/style/styled'
import type { AccordionDetailsProps } from '../../../../react/src/Accordion/AccordionDetails/AccordionDetails.types'
import { inText, useAccordion } from '../AccordionContext'

// The phone's AccordionDetails, over the same props as the web's: a platform `View` padded as the web's,
// a text in it drawn in a `Text` of the accordion's color.

const DetailsRoot = styled('div', {
  name: 'AccordionDetails',
  label: 'AccordionDetails',
  shouldForwardProp: accordionDetailsShouldForwardProp,
})<{ hasGutters: boolean }>(
  ({ theme, hasGutters }: { theme: StyleTheme; hasGutters: boolean }) => ({
    paddingTop: theme.space[1],
    paddingBottom: theme.space[2],
    paddingLeft: hasGutters ? theme.space[2] : 0,
    paddingRight: hasGutters ? theme.space[2] : 0,
  })
)

/** @description What an `Accordion` opens: the padded body of its region. */
export function AccordionDetails({
  children,
  className,
  style,
  ...rest
}: Readonly<AccordionDetailsProps>) {
  const { hasGutters, textColor } = useAccordion('AccordionDetails')
  return (
    <DetailsRoot hasGutters={hasGutters} {...mergeOverrides({ style, className })} {...rest}>
      {inText(children, textColor)}
    </DetailsRoot>
  )
}
