import { Children, useMemo, useState } from 'react'
import { space } from '@soroush.tech/styled-system'
import { accordionGroupShouldForwardProp } from '@gild-ui/shared/styles/AccordionGroup'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../../platform/overrides'
import { styled } from '../../../../react/src/style/styled'
import { useDefaultProps } from '../../../../react/src/theme/hooks/useDefaultProps'
import type {
  AccordionGroupProps,
  AccordionGroupVariant,
} from '../../../../react/src/Accordion/AccordionGroup/AccordionGroup.types'
import { AccordionGroupContext, AccordionJointContext } from '../AccordionContext'

// The phone's AccordionGroup, over the same props as the web's: a column of accordions, with a gap
// between them or, attached, joined into one block - each accordion is told where it sits and draws
// its joints. A phone has no arrow keys to move between the summaries: the screen reader's own
// gestures go from one to the next.

const GroupRoot = styled('div', {
  name: 'AccordionGroup',
  label: 'AccordionGroup',
  shouldForwardProp: accordionGroupShouldForwardProp,
  systemProps: [space],
})<{ variant: AccordionGroupVariant }>(
  ({ theme, variant }: { theme: StyleTheme; variant: AccordionGroupVariant }) => ({
    flexDirection: 'column',
    gap: variant === 'attached' ? 0 : theme.space[1],
  })
)

/**
 * @description A column of accordions that, with `isExclusive`, keep one open at a time. An
 * accordion given `isExpanded` is its owner's, and the group leaves it alone.
 */
export function AccordionGroup({
  children,
  isExclusive: isExclusiveProp,
  variant: variantProp,
  className,
  style,
  ...rest
}: Readonly<AccordionGroupProps>) {
  const dp = useDefaultProps('AccordionGroup')
  const isExclusive = isExclusiveProp ?? dp.isExclusive ?? false
  const variant = variantProp ?? dp.variant ?? 'separated'
  const [openId, setOpenId] = useState<string | null | undefined>(undefined)
  const context = useMemo(() => ({ isExclusive, openId, setOpenId }), [isExclusive, openId])
  const accordions = Children.toArray(children)
  // Where each accordion sits, one value per place, kept while the count is the same.
  const count = accordions.length
  const joints = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => ({
        isFirst: index === 0,
        isLast: index === count - 1,
      })),
    [count]
  )

  return (
    <AccordionGroupContext.Provider value={context}>
      <GroupRoot variant={variant} {...mergeOverrides({ style, className })} {...rest}>
        {variant === 'attached'
          ? accordions.map((accordion, index) => (
              <AccordionJointContext.Provider
                // `Children.toArray` gives each child a key of its own.
                key={(accordion as { key?: string }).key ?? index}
                value={joints[index]}
              >
                {accordion}
              </AccordionJointContext.Provider>
            ))
          : accordions}
      </GroupRoot>
    </AccordionGroupContext.Provider>
  )
}
