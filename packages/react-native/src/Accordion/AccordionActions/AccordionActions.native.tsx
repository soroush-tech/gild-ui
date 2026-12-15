import { accordionActionsShouldForwardProp } from '@gild-ui/shared/styles/AccordionActions'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../../platform/overrides'
import { styled } from '../../../../react/src/style/styled'
import type { AccordionActionsProps } from '../../../../react/src/Accordion/AccordionActions/AccordionActions.types'
import { inText, useAccordion } from '../AccordionContext'

// The phone's AccordionActions, over the same props as the web's: a row of the platform at the end of
// the region, padded as the web's.

const ActionsRoot = styled('div', {
  name: 'AccordionActions',
  label: 'AccordionActions',
  shouldForwardProp: accordionActionsShouldForwardProp,
})<{ hasGutters: boolean }>(
  ({ theme, hasGutters }: { theme: StyleTheme; hasGutters: boolean }) => ({
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: theme.space[1],
    paddingTop: theme.space[1],
    paddingBottom: theme.space[1],
    paddingLeft: hasGutters ? theme.space[2] : 0,
    paddingRight: hasGutters ? theme.space[2] : 0,
  })
)

/** @description The foot of an `Accordion` region: its buttons, at the end of a row. */
export function AccordionActions({
  children,
  className,
  style,
  ...rest
}: Readonly<AccordionActionsProps>) {
  const { hasGutters, textColor } = useAccordion('AccordionActions')
  return (
    <ActionsRoot hasGutters={hasGutters} {...mergeOverrides({ style, className })} {...rest}>
      {inText(children, textColor)}
    </ActionsRoot>
  )
}
