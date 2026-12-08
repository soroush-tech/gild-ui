'use client'

import { Children, useId } from 'react'
import { styled } from '../../style/styled'
import { keep } from '@umber-style/rtl'
import { Typography } from '../../Typography'
import { mergeOverrides } from '#overrides'
import {
  navGroupHeadingStyles,
  navGroupListStyles,
  navGroupSummaryStyles,
} from '@gild-ui/shared/styles/NavGroup'
import type { NavGroupProps } from './NavGroup.types'

export type { NavGroupProps } from './NavGroup.types'

const NavGroupRoot = styled('section', { name: 'NavGroup', label: 'NavGroup' })({})

// The root of a group that folds: the same slot, on the element that folds.
const NavGroupDetails = styled('details', { name: 'NavGroup', label: 'NavGroup' })({})

// The name of a group that does not fold.
const NavGroupHeading = styled(Typography, {
  name: 'NavGroup',
  slot: 'label',
  label: 'NavGroupLabel',
})(navGroupHeadingStyles)

// The name of a group that folds: a row, with an arrow that turns as it opens. The browser's own
// marker is dropped for it.
const NavGroupSummary = styled('summary', {
  name: 'NavGroup',
  slot: 'label',
  label: 'NavGroupLabel',
})(navGroupSummaryStyles(keep))

const NavGroupList = styled('ul', {
  name: 'NavGroup',
  slot: 'list',
  label: 'NavGroupList',
})(navGroupListStyles)

/**
 * @description A group of a `NavTree`: a name over a list of `NavLink`s. Plain, the name is a
 * heading and the links always show; collapsible, the name is a `summary` and the links fold under
 * it - a native `details`, so it folds and opens with scripts off.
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
  const list = (
    <NavGroupList {...slotProps?.list}>
      {Children.toArray(children).map((child, index) => (
        // toArray gave each child a key of its own.
        <li key={(child as { key?: string }).key ?? index}>{child}</li>
      ))}
    </NavGroupList>
  )
  if (isCollapsible) {
    return (
      <NavGroupDetails
        open={isOpen}
        {...rest}
        {...mergeOverrides(slotProps?.root, { style, className })}
      >
        <NavGroupSummary {...slotProps?.label}>{label}</NavGroupSummary>
        {list}
      </NavGroupDetails>
    )
  }
  return (
    <NavGroupRoot
      aria-labelledby={headingId}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      <NavGroupHeading {...slotProps?.label} id={headingId} variant="subtitle2" as="h2">
        {label}
      </NavGroupHeading>
      {list}
    </NavGroupRoot>
  )
}
