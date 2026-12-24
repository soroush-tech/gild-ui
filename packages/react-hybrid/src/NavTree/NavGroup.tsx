'use client'

import { Children, useId } from 'react'
import { navGroupElements } from '@gild-ui/shared/elements/NavGroup'
import { BaseInline, BaseView } from '../base'
import { BaseSummary, useDisclosure } from '../base/disclosure'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { Typography } from '../Typography'
import {
  navGroupArrowStyles,
  navGroupHeadingStyles,
  navGroupListStyles,
  navGroupNameStyles,
  navGroupSummaryStyles,
  type NavGroupArrowStyleProps,
} from './NavTree.styles'
import type { NavGroupProps } from '@gild-ui/react-core/NavTree/NavGroup/NavGroup.types'

const NavGroupRoot = styled(BaseView, navGroupElements.root)()

// The name of a group that does not fold.
const NavGroupHeading = styled(Typography, navGroupElements.label)(navGroupHeadingStyles)

// The name of a group that folds: the same slot, on the summary.
const NavGroupSummary = styled(BaseSummary, navGroupElements.label)(...navGroupSummaryStyles)

const NavGroupName = styled(BaseInline, { label: 'NavGroupName' })(navGroupNameStyles)

const NavGroupArrow = styled(BaseInline, {
  label: 'NavGroupArrow',
  shouldForwardProp: (prop, isAttribute) => prop !== 'isOpen' && isAttribute(prop),
})<NavGroupArrowStyleProps>(navGroupArrowStyles)

const NavGroupList = styled(BaseView, navGroupElements.list)(navGroupListStyles)

const NavGroupItem = styled(BaseView, { label: 'NavGroupItem' })()

/**
 * A group of a `NavTree`: a name over a list of `NavLink`s. Plain, the name is a heading and the links
 * always show. Collapsible, the links fold under the name: on the web a `details`, which folds and opens
 * with scripts off; on a phone a button over a `Collapse`. Its props are `@gild-ui/react`'s.
 */
export function NavGroup({
  label,
  children,
  isCollapsible = false,
  isOpen = false,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<NavGroupProps>) {
  const headingId = useId()
  const disclosure = useDisclosure(isOpen)
  const list = (
    <NavGroupList as="ul" {...mergeOverrides(slotProps?.list)}>
      {Children.toArray(children).map((child, index) => (
        // toArray gave each child a key of its own.
        <NavGroupItem as="li" key={(child as { key?: string }).key ?? index}>
          {child}
        </NavGroupItem>
      ))}
    </NavGroupList>
  )
  const root = mergeOverrides(slotProps?.root, { style, className })
  if (isCollapsible) {
    return (
      <NavGroupRoot {...disclosure.rootProps} {...rest} {...root}>
        <NavGroupSummary {...mergeOverrides(slotProps?.label)} {...disclosure.summaryProps}>
          <NavGroupName>{label}</NavGroupName>
          <NavGroupArrow isOpen={disclosure.isOpen} aria-hidden />
        </NavGroupSummary>
        {disclosure.content(list)}
      </NavGroupRoot>
    )
  }
  return (
    <NavGroupRoot as="section" aria-labelledby={headingId} {...rest} {...root}>
      <NavGroupHeading
        {...mergeOverrides(slotProps?.label)}
        id={headingId}
        variant="subtitle2"
        as="h2"
      >
        {label}
      </NavGroupHeading>
      {list}
    </NavGroupRoot>
  )
}
