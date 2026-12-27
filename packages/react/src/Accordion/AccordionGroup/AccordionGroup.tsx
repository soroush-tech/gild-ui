'use client'

import { useMemo, useState, type KeyboardEvent } from 'react'
import { space } from '@soroush.tech/styled-system'
import { styled } from '@gild-ui/react-core/style/styled'
import {
  ACCORDION_KEYS,
  ACCORDION_SUMMARIES,
  accordionGroupShouldForwardProp,
  accordionGroupStyles,
  getAccordionTarget,
} from '@gild-ui/shared/styles/AccordionGroup'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { AccordionGroupContext } from '../AccordionContext'
import type {
  AccordionGroupProps,
  AccordionGroupVariant,
} from '@gild-ui/react-core/Accordion/AccordionGroup/AccordionGroup.types'

const GroupRoot = styled('div', {
  name: 'AccordionGroup',
  label: 'AccordionGroup',
  shouldForwardProp: accordionGroupShouldForwardProp,
  systemProps: [space],
})<{ variant: AccordionGroupVariant }>(accordionGroupStyles)

/**
 * @description A column of accordions that move by the keys - ArrowDown and ArrowUp step between
 * their summaries (round the ends), Home and End go to the first and last - and, with
 * `isExclusive`, keep one open at a time. A summary that is off is skipped. An accordion given
 * `isExpanded` is its owner's, and the group leaves it alone.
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

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!ACCORDION_KEYS.has(event.key)) return
    const summaries = [...event.currentTarget.querySelectorAll<HTMLElement>(ACCORDION_SUMMARIES)]
    const from = summaries.indexOf(event.target as HTMLElement)
    // A key on anything but a summary - a button in a region - is that control's own.
    if (from === -1) return
    event.preventDefault()
    getAccordionTarget(summaries, from, event.key).focus()
  }

  return (
    <AccordionGroupContext.Provider value={context}>
      <GroupRoot
        variant={variant}
        style={style}
        className={className}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        {children}
      </GroupRoot>
    </AccordionGroupContext.Provider>
  )
}
