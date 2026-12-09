import { Children, useContext, useId, useMemo, useState, type SyntheticEvent } from 'react'
import { space } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { getSurfaceRadius } from '@gild-ui/core/utils'
import {
  accordionShouldForwardProp,
  getRegionId,
  getSummaryId,
  type AccordionStyleProps,
} from '@gild-ui/shared/styles/Accordion'
import { mergeOverrides } from '../../platform/overrides'
import { styled } from '../../../../react/src/style/styled'
import { useDefaultProps } from '../../../../react/src/theme/hooks/useDefaultProps'
import type { AccordionProps } from '../../../../react/src/Accordion/Accordion/Accordion.types'
import { Collapse } from '../../Collapse'
import {
  AccordionContext,
  AccordionGroupContext,
  AccordionJointContext,
  type AccordionJoint,
} from '../AccordionContext'

// The phone's Accordion, over the same props as the web's: a platform `View` with the surface of the
// web's, and the region in a `Collapse`. Its text color is given to its parts, as a phone's text takes
// no color from a view around it. In an attached group, its joints are drawn from where it sits.

type RootStyle = AccordionStyleProps & { joint: AccordionJoint | null }

/** An attached group's joints: one border at each, the corners that meet square. */
const jointStyles = (joint: AccordionJoint | null) => ({
  ...(joint &&
    !joint.isFirst && { borderTopWidth: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0 }),
  ...(joint && !joint.isLast && { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }),
})

const AccordionRegion = styled('div', {
  name: 'Accordion',
  slot: 'region',
  label: 'AccordionRegion',
})({})

const AccordionRoot = styled('div', {
  name: 'Accordion',
  label: 'Accordion',
  shouldForwardProp: (prop) => accordionShouldForwardProp(prop) && prop !== 'joint',
  systemProps: [space],
})<Omit<RootStyle, 'theme'>>(({ theme, borderRadius, bg, joint }: RootStyle) => ({
  overflow: 'hidden',
  backgroundColor: theme.background[bg ?? themeDefault(theme, 'surfaceBg', 'paper')],
  borderWidth: theme.borderWidths.thin,
  borderStyle: 'solid',
  borderColor: theme.border.default,
  borderRadius: getSurfaceRadius(theme, borderRadius),
  ...jointStyles(joint),
}))

/**
 * @description A heading that opens and closes a region. The first child is the
 * `AccordionSummary`, a button in a heading; the rest is the region it opens, named by the summary,
 * which says whether it is open. Open or closed it owns, until `isExpanded` takes it over. In an
 * `AccordionGroup` with `isExclusive`, one is open at a time.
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
  // A phone's text takes no color from around it: the parts are given the accordion's.
  const textColor = textColorProp ?? dp.textColor ?? 'initial'
  const hasGutters = hasGuttersProp ?? dp.hasGutters ?? true
  const borderRadius = borderRadiusProp ?? dp.borderRadius
  const bg = bgProp ?? dp.bg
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
      textColor,
      toggle: (event: SyntheticEvent) => {
        const next = !isExpanded
        setOwnExpanded(next)
        group?.setOpenId(next ? baseId : null)
        onChange?.(event, next)
      },
    }),
    [baseId, isExpanded, disabled, hasGutters, textColor, setOwnExpanded, group, onChange]
  )

  const [summary, ...region] = Children.toArray(children)
  return (
    <AccordionContext.Provider value={context}>
      <AccordionRoot
        borderRadius={borderRadius}
        bg={bg}
        joint={joint}
        {...mergeOverrides(slotProps?.root, { style, className })}
        data-testid={dataTestid}
        {...spaceProps}
      >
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
      </AccordionRoot>
    </AccordionContext.Provider>
  )
}
