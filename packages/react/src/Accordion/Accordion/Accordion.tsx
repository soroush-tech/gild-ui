'use client'

import { Children, useContext, useId, useMemo, type SyntheticEvent } from 'react'
import { space } from '@soroush.tech/styled-system'
import { styled } from '@gild-ui/react-core/style/styled'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import {
  accordionRootStyles,
  accordionShouldForwardProp,
  getRegionId,
  getSummaryId,
  type AccordionStyleProps,
} from '@gild-ui/shared/styles/Accordion'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { Collapse } from '#src/Collapse'
import { useControlled } from '@gild-ui/hooks/useControlled'
import { AccordionContext, AccordionGroupContext } from '../AccordionContext'
import type { AccordionProps } from '@gild-ui/react-core/Accordion/Accordion/Accordion.types'

const AccordionRoot = styled('div', {
  name: 'Accordion',
  label: 'Accordion',
  shouldForwardProp: accordionShouldForwardProp,
  systemProps: [space],
})<Omit<AccordionStyleProps, 'theme'>>(accordionRootStyles)

const AccordionRegion = styled('div', {
  name: 'Accordion',
  slot: 'region',
  label: 'AccordionRegion',
})({})

/**
 * @description A heading that opens and closes a region. The first child is the
 * `AccordionSummary`, a button in a heading; the rest is the region it opens - a
 * `role="region"` named by the summary, which in turn `aria-expanded` and `aria-controls` it.
 * Open or closed it owns, until `isExpanded` takes it over. In an `AccordionGroup` the arrows,
 * Home and End move between the summaries, and the group may keep one open at a time.
 */
export function Accordion({
  children,
  isExpanded: isExpandedProp,
  defaultExpanded = false,
  onChange,
  disabled = false,
  hasGutters: hasGuttersProp,
  borderRadius: borderRadiusProp,
  bg: bgProp,
  textColor: textColorProp,
  transition: Transition = Collapse,
  className,
  style,
  slotProps,
  'data-testid': dataTestid,
  ...spaceProps
}: Readonly<AccordionProps>) {
  const dp = useDefaultProps('Accordion')
  const hasGutters = hasGuttersProp ?? dp.hasGutters ?? true
  const borderRadius = borderRadiusProp ?? dp.borderRadius
  const bg = bgProp ?? dp.bg
  const textColor = textColorProp ?? dp.textColor
  const baseId = useId()
  const group = useContext(AccordionGroupContext)
  const [ownExpanded, setOwnExpanded] = useControlled({
    controlled: isExpandedProp,
    default: defaultExpanded,
  })
  // An owner's word first; then the group's, once it has been asked to open one; then its own.
  const isInGroup = group?.isExclusive && group.openId !== undefined
  const isExpanded = isExpandedProp ?? (isInGroup ? group.openId === baseId : ownExpanded)

  const context = useMemo(
    () => ({
      baseId,
      isExpanded,
      disabled,
      hasGutters,
      toggle: (event: SyntheticEvent) => {
        const next = !isExpanded
        setOwnExpanded(next)
        group?.setOpenId(next ? baseId : null)
        onChange?.(event, next)
      },
    }),
    [baseId, isExpanded, disabled, hasGutters, setOwnExpanded, group, onChange]
  )

  const [summary, ...region] = Children.toArray(children)
  return (
    <AccordionContext.Provider value={context}>
      <AccordionRoot
        borderRadius={borderRadius}
        bg={bg}
        textColor={textColor}
        {...mergeOverrides(slotProps?.root, { style, className })}
        data-testid={dataTestid}
        {...spaceProps}
      >
        {summary}
        <Transition isShown={isExpanded} shouldAppear={false}>
          <AccordionRegion
            {...slotProps?.region}
            role="region"
            id={getRegionId(baseId)}
            aria-labelledby={getSummaryId(baseId)}
          >
            {region}
          </AccordionRegion>
        </Transition>
      </AccordionRoot>
    </AccordionContext.Provider>
  )
}
