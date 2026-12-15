'use client'

import {
  Children,
  useContext,
  useId,
  useMemo,
  useState,
  type ComponentType,
  type SyntheticEvent,
} from 'react'
import { space } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import {
  accordionShouldForwardProp,
  getRegionId,
  getSummaryId,
} from '@gild-ui/shared/styles/Accordion'
import { BaseView, TextScope } from '../../base'
import { Collapse } from '../../Collapse'
import { useTheme } from '../../engine/styleEngine'
import { useDefaultProps } from '../../hooks/useDefaultProps'
import { mergeOverrides } from '../../style/overrides'
import { styled } from '../../style/styled'
import { systemParsers } from '../../style/systemProps'
import { AccordionContext, AccordionGroupContext, AccordionJointContext } from '../AccordionContext'
import { accordionRootStyles, type AccordionStyleProps } from './Accordion.styles'
import type { AccordionProps } from '../../../../react/src/Accordion/Accordion/Accordion.types'

type Props = Record<string, unknown>

const AccordionRoot = styled(BaseView, {
  name: 'Accordion',
  label: 'Accordion',
  shouldForwardProp: (prop, isAttribute) =>
    prop !== 'joint' && accordionShouldForwardProp(prop, isAttribute),
  systemProps: systemParsers([space]),
})<AccordionStyleProps>(accordionRootStyles) as unknown as ComponentType<Props>

const AccordionRegion = styled(BaseView, {
  name: 'Accordion',
  slot: 'region',
  label: 'AccordionRegion',
})() as unknown as ComponentType<Props>

/**
 * A heading that opens and closes a region. The first child is the `AccordionSummary`, a button in a
 * heading; the rest is the region it opens, named by the summary, which says whether it is open and which
 * region it controls. Open or closed it owns, until `isExpanded` takes it over. In an `AccordionGroup` the
 * arrows, Home and End move between the summaries on the web, and the group may keep one open at a time.
 * Its props are `@gild-ui/react`'s.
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
  const theme = useTheme()
  const dp = useDefaultProps('Accordion')
  const hasGutters = hasGuttersProp ?? dp.hasGutters ?? true
  const borderRadius = borderRadiusProp ?? dp.borderRadius
  const bg = bgProp ?? dp.bg
  const textColor = textColorProp ?? dp.textColor
  const tone = theme.text[textColor ?? themeDefault(theme, 'textColor', 'initial')]
  const baseId = useId()
  const group = useContext(AccordionGroupContext)
  const joint = useContext(AccordionJointContext)
  // Its own state, which an owner's `isExpanded` overrides while it is given.
  const [ownExpanded, setOwnExpanded] = useState(defaultExpanded)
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
    [baseId, isExpanded, disabled, hasGutters, group, onChange]
  )

  const [summary, ...region] = Children.toArray(children)
  return (
    <AccordionContext.Provider value={context}>
      <AccordionRoot
        borderRadius={borderRadius}
        bg={bg}
        textColor={textColor}
        joint={joint}
        {...mergeOverrides(slotProps?.root, { style, className })}
        data-testid={dataTestid}
        {...spaceProps}
      >
        <TextScope color={tone}>
          {summary}
          <Transition isShown={isExpanded} shouldAppear={false}>
            <AccordionRegion
              {...mergeOverrides(slotProps?.region)}
              role="region"
              id={getRegionId(baseId)}
              aria-labelledby={getSummaryId(baseId)}
            >
              {region}
            </AccordionRegion>
          </Transition>
        </TextScope>
      </AccordionRoot>
    </AccordionContext.Provider>
  )
}
