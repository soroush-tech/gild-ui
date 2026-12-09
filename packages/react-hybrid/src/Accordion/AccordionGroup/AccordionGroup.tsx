'use client'

import { Children, useMemo, useState, type ComponentType } from 'react'
import { space } from '@soroush.tech/styled-system'
import {
  ACCORDION_SUMMARIES,
  accordionGroupShouldForwardProp,
} from '@gild-ui/shared/styles/AccordionGroup'
import { BaseView, useRovingFocus } from '../../base'
import { useDefaultProps } from '../../hooks/useDefaultProps'
import { mergeOverrides } from '../../style/overrides'
import { styled } from '../../style/styled'
import { systemParsers } from '../../style/systemProps'
import { AccordionGroupContext, AccordionJointContext } from '../AccordionContext'
import { accordionGroupStyles, type AccordionGroupStyleProps } from './AccordionGroup.styles'
import type { AccordionGroupProps } from '../../../../react/src/Accordion/AccordionGroup/AccordionGroup.types'

const GroupRoot = styled(BaseView, {
  name: 'AccordionGroup',
  label: 'AccordionGroup',
  shouldForwardProp: accordionGroupShouldForwardProp,
  systemProps: systemParsers([space]),
})<AccordionGroupStyleProps>(accordionGroupStyles) as unknown as ComponentType<
  Record<string, unknown>
>

/**
 * A column of accordions that move by the keys on the web (ArrowDown and ArrowUp step between their
 * summaries, round the ends; Home and End go to the first and last; a summary that is off is skipped)
 * and, with `isExclusive`, keep one open at a time. An accordion given `isExpanded` is its owner's, and
 * the group leaves it alone. Its props are `@gild-ui/react`'s.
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
  const keys = useRovingFocus(ACCORDION_SUMMARIES)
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
      <GroupRoot variant={variant} {...keys} {...mergeOverrides({ style, className })} {...rest}>
        {variant === 'attached'
          ? accordions.map((accordion, index) => (
              <AccordionJointContext.Provider
                // `Children.toArray` gives each child a key of its own.
                key={(accordion as { key: string }).key}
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
